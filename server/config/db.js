const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 5000 // Timeout after 5s instead of 30s
        });
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);

        mongoose.connection.on('error', err => {
            console.error(`❌ MongoDB Runtime Error: ${err}`);
        });

        mongoose.connection.on('disconnected', () => {
            console.warn('⚠️ MongoDB Disconnected');
        });

    } catch (error) {
        console.error(`❌ MongoDB Initial Connection Error: ${error.message}`);
        console.error('👉 Make sure MongoDB is running on localhost:27017');
        process.exit(1);
    }
};

module.exports = connectDB;
