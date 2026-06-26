require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Course = require('./models/Course');
const connectDB = require('./config/db');

const checkBDT = async () => {
    try {
        await connectDB();
        const course = await Course.findOne({});
        const user = await User.findOne({ role: 'learner' });

        console.log('--- BDT CHECK ---');
        console.log(`Course: ${course.title} | Price: ৳${course.price}`);
        console.log(`User: ${user.username} | Balance: ৳${user.bankAccount.balance}`);
        console.log('-----------------');

        process.exit(0);
    } catch (error) {
        process.exit(1);
    }
};

checkBDT();
