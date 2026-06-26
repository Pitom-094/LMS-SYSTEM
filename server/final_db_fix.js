require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Transaction = require('./models/Transaction');
const Course = require('./models/Course');

const fix = async () => {
    try {
        console.log('--- Aggressive DB Fix Start ---');
        const uri = 'mongodb://127.0.0.1:27017/lms_database';
        console.log(`Connecting to ${uri}...`);
        await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
        console.log('Connected.');

        // 1. Ensure Admin User exists and is correct
        console.log('Check Admin...');
        let admin = await User.findOne({ role: 'admin' });
        if (!admin) {
            console.log('Creating Admin...');
            admin = await User.create({
                username: 'admin',
                email: 'admin@lms.com',
                password: 'admin123',
                name: 'System Admin',
                role: 'admin',
                bankAccount: { accountNumber: 'ADMIN_HOLDING', secret: 'admin123', balance: 0 }
            });
        } else if (!admin.bankAccount || !admin.bankAccount.accountNumber) {
            console.log('Patching Admin Bank...');
            admin.bankAccount = { accountNumber: 'ADMIN_HOLDING', secret: 'admin123', balance: admin.bankAccount ? admin.bankAccount.balance : 0 };
            await admin.save();
        }
        console.log('Admin OK.');

        // 2. Patch all instructors to have bank accounts
        console.log('Checking Instructors...');
        const instructors = await User.find({ role: 'instructor' });
        for (const inst of instructors) {
            if (!inst.bankAccount || !inst.bankAccount.accountNumber) {
                console.log(`Patching Instructor: ${inst.username}`);
                inst.bankAccount = {
                    accountNumber: 'INST_' + inst._id.toString().slice(-6),
                    secret: 'pass123',
                    balance: inst.bankAccount ? inst.bankAccount.balance : 0
                };
                await inst.save();
            }
        }
        console.log('Instructors OK.');

        // 3. Diagnose Pending Transactions
        console.log('Checking Pending Transactions...');
        const pending = await Transaction.find({ status: 'pending_validation' });
        console.log(`Found ${pending.length} pending transactions.`);

        for (const t of pending) {
            console.log(`Checking Transaction ${t._id}...`);
            const course = await Course.findById(t.course);
            if (!course) {
                console.log(`  BAD: Course missing. Deleting transaction.`);
                await Transaction.findByIdAndDelete(t._id);
                continue;
            }
            const learner = await User.findById(t.user);
            if (!learner) {
                console.log(`  BAD: Learner missing. Deleting transaction.`);
                await Transaction.findByIdAndDelete(t._id);
                continue;
            }
            console.log(`  OK: Linked to Learner ${learner.username} and Course ${course.title}`);
        }

        console.log('--- Fix Complete! ---');
        process.exit(0);
    } catch (e) {
        console.error('FATAL ERROR DURING FIX:', e);
        process.exit(1);
    }
};

fix();
