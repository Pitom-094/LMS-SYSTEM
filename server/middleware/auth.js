const jwt = require('jsonwebtoken');
const User = require('../models/User');
const fs = require('fs');

const protect = async (req, res, next) => {
    const logFile = 'diagnostic.log';
    const log = (msg) => fs.appendFileSync(logFile, `[${new Date().toISOString()}] [AUTH] ${msg}\n`);

    let token;

    log(`Request: ${req.method} ${req.originalUrl}`);

    // Check for token in Authorization header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // Get token from header
            token = req.headers.authorization.split(' ')[1];
            log('Token found in header');

            // Verify token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            log(`Token decoded. User ID: ${decoded.id}`);

            // Get user from token (exclude password)
            req.user = await User.findById(decoded.id).select('-password');

            if (!req.user) {
                log(`Error: User ${decoded.id} not found in DB`);
                return res.status(401).json({
                    success: false,
                    message: 'User not found'
                });
            }

            log(`User ${req.user.username} authenticated.`);
            next();
        } catch (error) {
            log(`AUTH CRITICAL SHUTDOWN: ${error.message}`);
            log(`Stack: ${error.stack}`);
            console.error('Auth middleware error:', error);
            return res.status(401).json({
                success: false,
                message: 'Not authorized, token failed'
            });
        }
    }

    if (!token) {
        log('Error: No token provided');
        return res.status(401).json({
            success: false,
            message: 'Not authorized, no token'
        });
    }
};

module.exports = { protect };
