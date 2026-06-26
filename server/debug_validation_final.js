const mongoose = require('mongoose');
const User = require('./models/User');
const Course = require('./models/Course');
const Transaction = require('./models/Transaction');
require('dotenv').config();

const run = async () => {
    try {
        console.log('Connecting to', process.env.MONGODB_URI);
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected');

        const transactions = await Transaction.find({ status: 'pending_validation' }).populate('course');
        console.log('Pending Transactions:', transactions.length);

        if (transactions.length > 0) {
            const t = transactions[0];
            console.log('Processing Transaction:', t._id);
            console.log('User:', t.user);
            console.log('Course:', t.course ? t.course.title : 'MISSING');
            console.log('Instructor:', t.course ? t.course.instructor : 'MISSING');

            if (!t.course) {
                console.log('Course missing, deleting transaction.');
                await Transaction.findByIdAndDelete(t._id);
            } else {
                // Try to resolve instructor
                const instructor = await User.findById(t.course.instructor);
                console.log('Instructor User:', instructor ? 'FOUND' : 'NOT FOUND');
                if (instructor) {
                    console.log('Instructor Bank:', instructor.bankAccount);
                    if (!instructor.bankAccount || !instructor.bankAccount.accountNumber) {
                        console.log('Updating Instructor Bank...');
                        instructor.bankAccount = { accountNumber: 'INST_FIX', secret: '123', balance: 0 };
                        await instructor.save();
                    }
                }

                // Try to resolve admin
                const admin = await User.findOne({ role: 'admin' });
                console.log('Admin User:', admin ? 'FOUND' : 'NOT FOUND');
                if (admin) {
                    console.log('Admin Bank:', admin.bankAccount);
                    if (!admin.bankAccount || !admin.bankAccount.accountNumber) {
                        console.log('Updating Admin Bank...');
                        admin.bankAccount = { accountNumber: 'ADM_FIX', secret: '123', balance: 0 };
                        await admin.save();
                    }
                }
            }
        } else {
            console.log('No pending transactions to debug.');
        }

        setTimeout(() => {
            console.log('Exiting...');
            process.exit(0);
        }, 2000);

    } catch (e) {
        console.error(e);
        process.exit(1);
    }
};

run();
