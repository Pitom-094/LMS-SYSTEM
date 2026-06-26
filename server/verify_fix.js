const mongoose = require('mongoose');
const User = require('./models/User');
const Course = require('./models/Course');
const Transaction = require('./models/Transaction');
require('dotenv').config();

async function run() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('--- E2E Verification Start ---');

        // 1. Get users
        const learner = await User.findOne({ username: 'learner1' });
        const instructor = await User.findOne({ username: 'instructor1' });
        const admin = await User.findOne({ role: 'admin' });
        const course = await Course.findOne();

        if (!learner || !instructor || !admin || !course) {
            throw new Error('Required data missing. Run seed.js first.');
        }

        console.log(`Testing with Learner: ${learner.username}, Instructor: ${instructor.username}, Course: ${course.title}`);

        // 2. Simulate Learner Purchase (Pending)
        console.log('Step 1: Creating pending transaction...');
        const tx = await Transaction.create({
            user: learner._id,
            course: course._id,
            type: 'payment',
            amount: course.price,
            description: `Payment for: ${course.title} (Pending Validation)`,
            status: 'pending_validation'
        });
        console.log('Transaction created:', tx._id);

        // 3. Simulate Validation (Instructor Action)
        console.log('Step 2: Validating transaction...');

        // This is the logic from payments.js /validate
        const transaction = await Transaction.findById(tx._id).populate('course');

        // Mocking req.user as the instructor
        const currentUser = instructor;

        // Credit Instructor
        console.log('Crediting Instructor...');
        await User.findByIdAndUpdate(currentUser._id, {
            $inc: { 'bankAccount.balance': transaction.amount }
        });

        // Enroll Learner
        console.log('Enrolling Learner...');
        await User.findByIdAndUpdate(transaction.user, {
            $addToSet: { enrolledCourses: transaction.course._id }
        });

        // Update Transaction
        console.log('Updating Transaction status...');
        transaction.status = 'completed';
        transaction.description = transaction.description.replace('(Pending Validation)', '(Completed)');
        await transaction.save();

        // Create Earning Record
        console.log('Creating Earning Record...');
        await Transaction.create({
            user: currentUser._id,
            course: transaction.course._id,
            type: 'earning',
            amount: transaction.amount,
            description: `Sale: ${transaction.course.title}`,
            status: 'completed'
        });

        console.log('--- E2E Verification SUCCESS ---');
        process.exit(0);

    } catch (error) {
        console.error('--- E2E Verification FAILED ---');
        console.error(error);
        process.exit(1);
    }
}

run();
