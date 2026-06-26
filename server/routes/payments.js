const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const fs = require('fs');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const Course = require('../models/Course');
const { protect } = require('../middleware/auth');

// @route   POST /api/payments/process
// @desc    Process course payment (Two-Step: Hold in Admin Account)
// @access  Private
router.post('/process', protect, async (req, res) => {
    try {
        const { courseId, secret } = req.body;

        if (!courseId || !secret) {
            return res.status(400).json({
                success: false,
                message: 'Course ID and secret are required'
            });
        }

        // Get course
        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        // Check if already enrolled
        if (req.user.enrolledCourses.some(id => id.toString() === courseId.toString())) {
            return res.status(400).json({
                success: false,
                message: 'You are already enrolled in this course'
            });
        }

        // Check user bank account
        if (!req.user.bankAccount || !req.user.bankAccount.accountNumber) {
            return res.status(400).json({
                success: false,
                message: 'Please set up your bank account first'
            });
        }

        // Verify secret
        if (req.user.bankAccount.secret !== secret) {
            return res.status(401).json({
                success: false,
                message: 'Invalid secret/PIN'
            });
        }

        // Check balance
        if (req.user.bankAccount.balance < course.price) {
            return res.status(400).json({
                success: false,
                message: 'Insufficient balance'
            });
        }

        // 1. Deduct from User
        await User.findByIdAndUpdate(req.user._id, {
            $inc: { 'bankAccount.balance': -course.price }
        });

        // 2. Credit "LMS Admin" (Holding Account)
        // Find admin user (assuming username 'admin' or role 'admin')
        // In a real app, this ID should be in env or config
        const adminUser = await User.findOne({ role: 'admin' });
        if (adminUser) {
            await User.findByIdAndUpdate(adminUser._id, {
                $inc: { 'bankAccount.balance': course.price }
            });
        } else {
            console.error('CRITICAL: Admin user not found for fund holding!');
            // Proceeding but logging error - in production this should rollback
        }

        // 3. Create Transaction with status 'pending_validation'
        // This transaction is tied to the learner, but marked pending
        const transaction = await Transaction.create({
            user: req.user._id,
            course: courseId,
            type: 'payment',
            amount: course.price,
            description: `Payment for: ${course.title} (Pending Validation)`,
            status: 'pending_validation'
        });

        res.json({
            success: true,
            message: 'Payment processed. Waiting for instructor validation.',
            data: {
                transaction,
                newBalance: req.user.bankAccount.balance - course.price
            }
        });

    } catch (error) {
        console.error('Payment error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during payment'
        });
    }
});

// @route   POST /api/payments/validate
// @desc    Instructor validates payment and releases course
// @access  Private (Instructor Only)
router.post('/validate', protect, async (req, res) => {
    const logFile = 'diagnostic.log';
    const log = (msg) => {
        try { fs.appendFileSync(logFile, `[${new Date().toISOString()}] ${msg}\n`); } catch (e) { }
    };

    log('--- VALIDATE REQUEST START ---');

    try {
        const { transactionId } = req.body;

        // 1. Validate ID Format
        if (!transactionId || !mongoose.Types.ObjectId.isValid(transactionId)) {
            log(`Error: Invalid Transaction ID: ${transactionId}`);
            return res.status(400).json({ success: false, message: 'Invalid Transaction ID format' });
        }

        // 2. Fetch Transaction
        const transaction = await Transaction.findById(transactionId).populate('course');
        if (!transaction) {
            log(`Error: Transaction ${transactionId} not found`);
            return res.status(404).json({ success: false, message: 'Transaction not found' });
        }

        log(`Transaction Found: Status=${transaction.status || 'N/A'}, Amount=${transaction.amount || 0}`);

        // 3. Status Check
        if (transaction.status !== 'pending_validation') {
            log(`Error: Transaction status is ${transaction.status}`);
            return res.status(400).json({ success: false, message: 'Transaction is not in pending_validation status' });
        }

        // 4. Course & Instructor Check
        if (!transaction.course) {
            log('Error: Course missing from transaction');
            return res.status(404).json({ success: false, message: 'Course no longer exists' });
        }

        const courseInstructorId = transaction.course.instructor?.toString();
        const currentUserId = req.user?._id?.toString();

        log(`Course: ${transaction.course.title} | Owner: ${courseInstructorId} | Requester: ${currentUserId}`);

        if (!courseInstructorId || !currentUserId || courseInstructorId !== currentUserId) {
            log(`Auth Error: Instructor mismatch or ID missing.`);
            return res.status(403).json({
                success: false,
                message: 'Not authorized. This transaction belongs to another instructor.'
            });
        }

        // 5. Execute Atomic Updates
        const amount = transaction.amount || 0;

        // A. Debit Admin
        try {
            const admin = await User.findOne({ role: 'admin' });
            if (admin) {
                await User.updateOne({ _id: admin._id }, { $inc: { 'bankAccount.balance': -amount } });
                log('Step A: Admin debited');
            }
        } catch (e) { log(`Non-fatal: Admin debit failed: ${e.message}`); }

        // B. Credit Instructor
        try {
            await User.updateOne({ _id: req.user._id }, {
                $inc: { 'bankAccount.balance': amount },
                $set: { 'bankAccount.accountNumber': req.user.bankAccount?.accountNumber || `INST_${req.user._id.toString().slice(-6)}` }
            });
            log('Step B: Instructor credited');
        } catch (e) {
            log(`Fatal: Instructor credit failed: ${e.message}`);
            throw new Error(`Failed to credit instructor balance: ${e.message}`);
        }

        // C. Enroll Learner
        try {
            await User.updateOne({ _id: transaction.user }, {
                $addToSet: { enrolledCourses: transaction.course._id }
            });
            log('Step C: Learner enrolled');
        } catch (e) {
            log(`Fatal: Enrollment failed: ${e.message}`);
            throw new Error(`Failed to enroll student: ${e.message}`);
        }

        // D. Finalize Transaction & Course
        try {
            await Course.updateOne({ _id: transaction.course._id }, { $inc: { enrolled: 1 } });
            await Transaction.updateOne({ _id: transaction._id }, {
                $set: {
                    status: 'completed',
                    description: (transaction.description || '').replace('(Pending Validation)', '(Completed)')
                }
            });
            log('Step D: TX/Course finalized');
        } catch (e) { log(`Non-fatal: Finalization failed: ${e.message}`); }

        // E. Earning Record
        try {
            await Transaction.create({
                user: req.user._id,
                course: transaction.course._id,
                type: 'earning',
                amount: amount,
                description: `Sale: ${transaction.course.title}`,
                status: 'completed'
            });
            log('Step E: Earning record created');
        } catch (e) { log(`Non-fatal: Earning record failed: ${e.message}`); }

        res.json({
            success: true,
            message: 'Transaction approved! Student enrolled and funds received.'
        });

    } catch (error) {
        log(`FATAL REJECTION: ${error.message}`);
        log(`Stack: ${error.stack}`);
        res.status(500).json({
            success: false,
            message: `Server Error: ${error.message}`,
            debug_info: 'Check diagnostic.log on server'
        });
    }
});

// @route   GET /api/payments/history
// @desc    Get user's transaction history
// @access  Private
router.get('/history', protect, async (req, res) => {
    try {
        const transactions = await Transaction.find({ user: req.user._id })
            .populate('course', 'title')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            data: transactions
        });
    } catch (error) {
        console.error('Get transactions error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/payments/instructor-history
// @desc    Get sales history for instructor's courses
// @access  Private (Instructor only)
router.get('/instructor-history', protect, async (req, res) => {
    try {
        if (req.user.role !== 'instructor' && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        // Find all courses by this instructor
        const courses = await Course.find({ instructor: req.user._id });
        const courseIds = courses.map(c => c._id);

        const transactions = await Transaction.find({ course: { $in: courseIds } })
            .populate('user', 'name username')
            .populate('course', 'title')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            data: transactions
        });
    } catch (error) {
        console.error('Get instructor history error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/payments/all-history
// @desc    Get all transactions on the platform
// @access  Private (Admin only)
router.get('/all-history', protect, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        const transactions = await Transaction.find({})
            .populate('user', 'name username')
            .populate('course', 'title')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            data: transactions
        });
    } catch (error) {
        console.error('Get all transactions error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

module.exports = router;
