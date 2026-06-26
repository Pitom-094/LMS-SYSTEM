require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Course = require('./models/Course');
const connectDB = require('./config/db');

const migrateToBDT = async () => {
    try {
        await connectDB();
        console.log('🚀 Starting BDT Migration...');

        // 1. Update Courses
        const courses = await Course.find({});
        console.log(`📚 Found ${courses.length} courses to update.`);

        for (let course of courses) {
            // Only multiply if it looks like a small (USD) price
            if (course.price < 500) {
                const oldPrice = course.price;
                course.price = Math.round(course.price * 50);
                await course.save();
                console.log(`   ✅ Updated Course "${course.title}": ৳${oldPrice} -> ৳${course.price}`);
            }
        }

        // 2. Update User Balances
        const users = await User.find({});
        console.log(`👥 Found ${users.length} users to update.`);

        for (let user of users) {
            if (user.bankAccount && user.bankAccount.balance < 10000) {
                const oldBalance = user.bankAccount.balance;
                user.bankAccount.balance = Math.round(user.bankAccount.balance * 50);
                await user.save();
                console.log(`   ✅ Updated User "${user.username}": ৳${oldBalance} -> ৳${user.bankAccount.balance}`);
            }
        }

        console.log('\n🎉 BDT Migration Complete!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Migration error:', error);
        process.exit(1);
    }
};

migrateToBDT();
