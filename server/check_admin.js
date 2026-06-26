require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const connectDB = require('./config/db');

const checkAdmin = async () => {
    try {
        await connectDB();
        console.log('Connected to DB');

        const admin = await User.findOne({ role: 'admin' });
        console.log('Admin User found:', admin ? 'YES' : 'NO');
        if (admin) {
            console.log('Admin ID:', admin._id);
            if (!admin.bankAccount || !admin.bankAccount.accountNumber) {
                console.log('Fixing Admin Bank Account...');
                admin.bankAccount = {
                    accountNumber: 'ADMIN_HOLDING',
                    secret: 'admin123',
                    balance: 0.00
                };
                await admin.save();
                console.log('Admin Bank Account Fixed.');
            } else {
                console.log('Admin Bank Account OK:', admin.bankAccount);
            }
        } else {
            console.log('Creating Admin User...');
            await User.create({
                username: 'admin',
                email: 'admin@lms.com',
                password: 'admin123',
                name: 'Admin User',
                role: 'admin',
                bankAccount: {
                    accountNumber: 'ADMIN_HOLDING',
                    secret: 'admin123',
                    balance: 0.00
                }
            });
            console.log('Admin User Created.');
        }

        const instructors = await User.find({ role: 'instructor' });
        console.log('Instructors found:', instructors.length);
        for (const inst of instructors) {
            console.log(`Checking Inspector ${inst.username}...`);
            if (!inst.bankAccount || !inst.bankAccount.accountNumber) {
                console.log(`Fixing Instructor ${inst.username} Bank Account...`);
                inst.bankAccount = {
                    accountNumber: 'INST_' + inst._id,
                    secret: 'pass123',
                    balance: 0.00
                };
                await inst.save();
                console.log('Fixed.');
            } else {
                console.log('OK.');
            }
        }

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

checkAdmin();
