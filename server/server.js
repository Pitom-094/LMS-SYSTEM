require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const connectDB = require('./config/db');

// Production Middleware
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');

// Initialize express
const app = express();

// Connect to MongoDB
console.log('[STARTUP] Connecting to MongoDB...');
connectDB();
console.log('[STARTUP] DB connection initiated (non-blocking)...');

// Security Headers
app.use(helmet({
    contentSecurityPolicy: false, // Disabled for development ease with inline scripts/styles
    crossOriginEmbedderPolicy: false
}));

// Compression
app.use(compression());

// Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    standardHeaders: true,
    legacyHeaders: false,
});
app.use('/api', limiter);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// Serve frontend static files
// Cache static assets for 1 day in production
app.use(express.static('../client', {
    maxAge: '1d'
}));

// Routes
// Serve static files
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// Route imports
const authRoutes = require('./routes/auth');
const coursesRoutes = require('./routes/courses');
const usersRoutes = require('./routes/users');
const paymentsRoutes = require('./routes/payments');
const uploadRoutes = require('./routes/upload');

app.use('/api/auth', authRoutes);
app.use('/api/courses', coursesRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/upload', uploadRoutes); // New upload route
console.log('[STARTUP] Routes initialized');

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'LMS API is running',
        timestamp: new Date().toISOString()
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        success: false,
        message: 'Something went wrong!',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`
🚀 Faiom learnhub Server Running
📡 URL: http://localhost:${PORT}
📁 Static: client/
        `);
});

// Handle server errors
server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
        console.error(`❌ Port ${PORT} is already in use.`);
        console.error(`💡 PRO TIP: Run 'npx kill-port ${PORT}' or close the process using this port.`);
        process.exit(1);
    } else {
        console.error('❌ Server error:', error);
    }
});
