const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');

// Generate JWT Token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d'
    });
};

// @route   POST /api/auth/register
// @desc    Register new user
// @access  Public
router.post('/register', [
    body('username').trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
    body('email').isEmail().withMessage('Please enter a valid email'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('name').notEmpty().withMessage('Name is required'),
    body('role').isIn(['learner', 'instructor', 'admin']).withMessage('Invalid role')
], async (req, res) => {
    try {
        // Validate input
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { username, email, password, name, role } = req.body;

        // Check if user exists
        const userExists = await User.findOne({ $or: [{ email }, { username }] });
        if (userExists) {
            return res.status(400).json({
                success: false,
                message: 'User already exists with that email or username'
            });
        }

        // Create user
        const user = await User.create({
            username,
            email,
            password,
            name,
            role
        });

        // Return user data with token
        res.status(201).json({
            success: true,
            data: {
                _id: user._id,
                username: user.username,
                email: user.email,
                name: user.name,
                role: user.role,
                enrolledCourses: [],
                token: generateToken(user._id)
            }
        });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during registration'
        });
    }
});

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', [
    body('username').notEmpty().withMessage('Username or Email is required'),
    body('password').notEmpty().withMessage('Password is required'),
    body('role').isIn(['learner', 'instructor', 'admin']).withMessage('Invalid role')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { username, password, role } = req.body;

        // Find user by username OR email
        console.log(`[LOGIN ATTEMPT] Username/Email: ${username}, Role: ${role}`);

        const user = await User.findOne({
            $or: [{ email: username.toLowerCase() }, { username: username }]
        }).select('+password');

        if (!user) {
            console.log('[LOGIN FAIL] User not found');
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Check role matches
        if (user.role !== role) {
            console.log(`[LOGIN FAIL] Role mismatch. Expected: ${user.role}, Got: ${role}`);
            return res.status(401).json({
                success: false,
                message: `Account exists but is not registered as a ${role}. Please switch roles.`
            });
        }

        // Check password
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            console.log('[LOGIN FAIL] Password incorrect');
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        console.log('[LOGIN SUCCESS] User logged in:', user.username);

        // Return user data with token
        res.json({
            success: true,
            data: {
                _id: user._id,
                username: user.username,
                email: user.email,
                name: user.name,
                role: user.role,
                enrolledCourses: user.enrolledCourses || [],
                token: generateToken(user._id)
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during login'
        });
    }
});

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
const { protect } = require('../middleware/auth');

router.get('/me', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id).populate('enrolledCourses');

        res.json({
            success: true,
            data: user
        });
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

module.exports = router;
