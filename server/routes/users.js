const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Course = require('../models/Course');
const Certificate = require('../models/Certificate');
const { protect } = require('../middleware/auth');

// @route   GET /api/users/enrolled
// @desc    Get user's enrolled courses
// @access  Private
router.get('/enrolled', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id).populate('enrolledCourses');

        res.json({
            success: true,
            data: user.enrolledCourses
        });
    } catch (error) {
        console.error('Get enrolled courses error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   PUT /api/users/bank
// @desc    Setup/update bank account
// @access  Private
router.put('/bank', protect, async (req, res) => {
    try {
        const { accountNumber, secret } = req.body;

        if (!accountNumber || !secret) {
            return res.status(400).json({
                success: false,
                message: 'Account number and secret are required'
            });
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.user._id,
            {
                $set: {
                    bankAccount: {
                        accountNumber,
                        secret,
                        balance: req.user.bankAccount?.balance || 1000.00
                    }
                }
            },
            { new: true, runValidators: true }
        );

        res.json({
            success: true,
            message: 'Bank account setup successful',
            data: {
                accountNumber: updatedUser.bankAccount.accountNumber,
                balance: updatedUser.bankAccount.balance
            }
        });
    } catch (error) {
        console.error('Bank setup error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/users/bank
// @desc    Get bank account info
// @access  Private
router.get('/bank', protect, async (req, res) => {
    try {
        if (!req.user.bankAccount || !req.user.bankAccount.accountNumber) {
            return res.status(404).json({
                success: false,
                message: 'No bank account found'
            });
        }

        res.json({
            success: true,
            data: {
                accountNumber: req.user.bankAccount.accountNumber,
                balance: req.user.bankAccount.balance
            }
        });
    } catch (error) {
        console.error('Get bank info error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/users/certificates
// @desc    Get user's certificates
// @access  Private
router.get('/certificates', protect, async (req, res) => {
    try {
        const certificates = await Certificate.find({ user: req.user._id })
            .populate('course', 'title')
            .sort({ issueDate: -1 });

        res.json({
            success: true,
            data: certificates
        });
    } catch (error) {
        console.error('Get certificates error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/users/certificates/:id
// @desc    Get a single certificate
// @access  Private
router.get('/certificates/:id', protect, async (req, res) => {
    try {
        const certificate = await Certificate.findOne({
            _id: req.params.id,
            user: req.user._id
        }).populate('course', 'title');

        if (!certificate) {
            return res.status(404).json({
                success: false,
                message: 'Certificate not found'
            });
        }

        res.json({
            success: true,
            data: certificate
        });
    } catch (error) {
        console.error('Get certificate error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   POST /api/users/certificates
// @desc    Add a new certificate
// @access  Private
router.post('/certificates', protect, async (req, res) => {
    try {
        const { courseId, courseName, userName } = req.body;

        if (!courseId || !courseName || !userName) {
            return res.status(400).json({
                success: false,
                message: 'All certificate details are required'
            });
        }

        const certificate = await Certificate.create({
            user: req.user._id,
            course: courseId,
            courseName,
            userName
        });

        res.status(201).json({
            success: true,
            data: certificate
        });
    } catch (error) {
        console.error('Add certificate error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/users
// @desc    Get all users
// @access  Private (Admin only)
router.get('/', protect, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        const users = await User.find({}).select('-password');
        res.json({
            success: true,
            count: users.length,
            data: users
        });
    } catch (error) {
        console.error('Get all users error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

module.exports = router;
