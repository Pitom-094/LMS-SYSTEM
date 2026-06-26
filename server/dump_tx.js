const mongoose = require('mongoose');
const User = require('./models/User');
const Transaction = require('./models/Transaction');
const Course = require('./models/Course');
require('dotenv').config();

async function run() {
    try {
        console.log('Connecting to mongodb://127.0.0.1:27017/lms_database');
        await mongoose.connect('mongodb://127.0.0.1:27017/lms_database', { serverSelectionTimeoutMS: 5000 });
        console.log('Connected');

        const txs = await Transaction.find().populate('course').populate('user', 'username name');
        console.log('\n--- TRANSACTIONS ---');
        txs.forEach(t => {
            console.log(`ID: ${t._id}`);
            console.log(`Type: ${t.type}, Status: ${t.status}, Amount: ${t.amount}`);
            console.log(`User: ${t.user ? t.user.username : 'N/A'}, Course: ${t.course ? t.course.title : 'N/A'}`);
            console.log(`Description: ${t.description}`);
            console.log('---');
        });

        const users = await User.find();
        console.log('\n--- USERS & BALANCES ---');
        users.forEach(u => {
            console.log(`${u.username} (${u.role}): balance: ${u.bankAccount ? u.bankAccount.balance : 'N/A'}`);
        });

        process.exit(0);
    } catch (e) {
        console.error('Error:', e);
        process.exit(1);
    }
}

run();
