require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Course = require('./models/Course');
const Transaction = require('./models/Transaction');

const run = async () => {
    try {
        console.log('--- DB Validation Debug Script V2 ---');
        console.log('URI:', process.env.MONGODB_URI);

        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected.');

        // 1. Find ANY pending transaction
        const transactions = await Transaction.find({ status: 'pending_validation' }).populate('course');
        console.log(`Found ${transactions.length} pending transactions.`);

        if (transactions.length === 0) {
            console.log('No pending transactions. Creating a dummy one for testing?');
            // ...
            process.exit(0);
        }

        const transaction = transactions[0];
        console.log(`Processing one: ${transaction._id}`);

        if (!transaction.course) {
            console.error('Course missing. Deleting flawed transaction.');
            await Transaction.findByIdAndDelete(transaction._id);
            process.exit(0);
        }

        // 2. Instructor
        const instructor = await User.findById(transaction.course.instructor);
        console.log('Instructor:', instructor ? instructor.username : 'NOT FOUND');

        if (!instructor.bankAccount || !instructor.bankAccount.accountNumber) {
            console.log('Fixing Instructor Bank...');
            instructor.bankAccount = {
                accountNumber: 'INST_FIXED',
                secret: 'cis',
                balance: 0
            };
            await instructor.save();
        }

        // 3. Admin
        let admin = await User.findOne({ role: 'admin' });
        if (!admin) {
            console.log('Creating Admin...');
            admin = await User.create({
                username: 'admin_fixed',
                email: 'admin_fixed@test.com',
                password: 'pass',
                name: 'Admin',
                role: 'admin',
                bankAccount: { accountNumber: 'ADM', secret: 's', balance: 0 }
            });
        }
        if (!admin.bankAccount || !admin.bankAccount.accountNumber) {
            console.log('Fixing Admin Bank...');
            admin.bankAccount = { accountNumber: 'ADM', secret: 's', balance: 0 };
            await admin.save();
        }

        // 4. Exec
        console.log('Executing $inc on Admin...');
        await User.findByIdAndUpdate(admin._id, { $inc: { 'bankAccount.balance': -transaction.amount } });

        console.log('Executing $inc on Instructor...');
        await User.findByIdAndUpdate(instructor._id, { $inc: { 'bankAccount.balance': transaction.amount } });

        console.log('DONE');
        process.exit(0);

    } catch (error) {
        console.error('FATAL:', error);
        process.exit(1);
    }
};

run();
