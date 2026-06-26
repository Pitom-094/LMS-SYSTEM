const mongoose = require('mongoose');
const User = require('./models/User');
const Transaction = require('./models/Transaction');
const fs = require('fs');
require('dotenv').config();

const statusFile = 'status_report.txt';
const log = (msg) => fs.appendFileSync(statusFile, msg + '\n');

async function check() {
    if (fs.existsSync(statusFile)) fs.unlinkSync(statusFile);
    log('--- DIAGNOSTIC REPORT ---');
    log(`Time: ${new Date().toISOString()}`);

    try {
        log('Connecting to MongoDB...');
        await mongoose.connect('mongodb://127.0.0.1:27017/lms_database', { serverSelectionTimeoutMS: 5000 });
        log('Connected.');

        const admin = await User.findOne({ role: 'admin' });
        log(`Admin found: ${!!admin}`);
        if (admin) log(`Admin Balance: ${admin.bankAccount ? admin.bankAccount.balance : 'N/A'}`);

        const pending = await Transaction.find({ status: 'pending_validation' });
        log(`Pending Transactions: ${pending.length}`);
        pending.forEach(t => log(`  - TX ID: ${t._id}, User: ${t.user}, Amount: ${t.amount}`));

        const instructors = await User.find({ role: 'instructor' });
        log(`Instructors: ${instructors.length}`);
        instructors.forEach(i => {
            log(`  - ${i.username}: Bank OK? ${!!(i.bankAccount && i.bankAccount.accountNumber)}, Balance: ${i.bankAccount ? i.bankAccount.balance : 'N/A'}`);
        });

        log('--- REPORT END ---');
        process.exit(0);
    } catch (e) {
        log(`FATAL ERROR: ${e.message}`);
        process.exit(1);
    }
}

check();
