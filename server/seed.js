require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Course = require('./models/Course');
const connectDB = require('./config/db');

const seedDatabase = async () => {
    try {
        // Connect to MongoDB
        await connectDB();

        // Clear existing data
        console.log('🗑️  Clearing existing data...');
        await User.deleteMany({});
        await Course.deleteMany({});

        // Create demo users
        console.log('👥 Creating demo users...');

        const learner = await User.create({
            username: 'learner1',
            email: 'learner@example.com',
            password: 'pass123',
            name: 'John Doe',
            role: 'learner',
            bankAccount: {
                accountNumber: '1234567890',
                secret: 'pass123',
                balance: 50000.00
            }
        });

        const instructor = await User.create({
            username: 'instructor1',
            email: 'instructor@example.com',
            password: 'pass123',
            name: 'Dr. Sarah Smith',
            role: 'instructor',
            bankAccount: {
                accountNumber: '0987654321',
                secret: 'pass123',
                balance: 250000.00
            }
        });

        const admin = await User.create({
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

        console.log('✅ Demo users created');

        // Create demo courses
        console.log('📚 Creating demo courses...');

        const courses = await Course.insertMany([
            {
                title: 'Web Development Masterclass',
                description: 'Learn HTML, CSS, JavaScript, and modern web frameworks from scratch.',
                instructor: instructor._id,
                instructorName: instructor.name,
                price: 5000.00,
                duration: '12 weeks',
                level: 'Beginner',
                thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400',
                enrolled: 1234,
                rating: 4.8,
                materials: [
                    { type: 'video', title: 'Introduction to Web Development', duration: '15:30', url: '#' },
                    { type: 'text', title: 'HTML Basics Guide', url: '#' },
                    { type: 'video', title: 'CSS Fundamentals', duration: '22:45', url: '#' },
                    { type: 'mcq', title: 'HTML & CSS Quiz', questions: 10, url: '#' }
                ]
            },
            {
                title: 'Data Science with Python',
                description: 'Master data analysis, visualization, and machine learning with Python.',
                instructor: instructor._id,
                instructorName: instructor.name,
                price: 7500.00,
                duration: '16 weeks',
                level: 'Intermediate',
                thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400',
                enrolled: 892,
                rating: 4.9,
                materials: [
                    { type: 'video', title: 'Python for Data Science', duration: '18:20', url: '#' },
                    { type: 'text', title: 'NumPy and Pandas Guide', url: '#' },
                    { type: 'video', title: 'Data Visualization', duration: '25:10', url: '#' },
                    { type: 'mcq', title: 'Python Basics Quiz', questions: 15, url: '#' }
                ]
            },
            {
                title: 'Digital Marketing Fundamentals',
                description: 'Learn SEO, social media marketing, content strategy, and analytics.',
                instructor: instructor._id,
                instructorName: instructor.name,
                price: 4000.00,
                duration: '8 weeks',
                level: 'Beginner',
                thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400',
                enrolled: 2156,
                rating: 4.7,
                materials: [
                    { type: 'video', title: 'Introduction to Digital Marketing', duration: '12:45', url: '#' },
                    { type: 'text', title: 'SEO Best Practices', url: '#' },
                    { type: 'audio', title: 'Social Media Strategy Podcast', duration: '30:00', url: '#' },
                    { type: 'mcq', title: 'Marketing Concepts Quiz', questions: 12, url: '#' }
                ]
            },
            {
                title: 'Mobile App Development',
                description: 'Build iOS and Android apps using React Native and Flutter.',
                instructor: instructor._id,
                instructorName: instructor.name,
                price: 8500.00,
                duration: '20 weeks',
                level: 'Advanced',
                thumbnail: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=400',
                enrolled: 567,
                rating: 4.9,
                materials: [
                    { type: 'video', title: 'Mobile Development Overview', duration: '20:15', url: '#' },
                    { type: 'text', title: 'React Native Setup Guide', url: '#' },
                    { type: 'video', title: 'Building Your First App', duration: '35:40', url: '#' },
                    { type: 'mcq', title: 'Mobile Development Quiz', questions: 20, url: '#' }
                ]
            },
            {
                title: 'UI/UX Design Principles',
                description: 'Master user interface design, user experience, and prototyping tools.',
                instructor: instructor._id,
                instructorName: instructor.name,
                price: 4500.00,
                duration: '10 weeks',
                level: 'Beginner',
                thumbnail: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400',
                enrolled: 1789,
                rating: 4.8,
                materials: [
                    { type: 'video', title: 'Introduction to UI/UX', duration: '14:30', url: '#' },
                    { type: 'text', title: 'Design Thinking Process', url: '#' },
                    { type: 'video', title: 'Figma Masterclass', duration: '28:20', url: '#' },
                    { type: 'mcq', title: 'Design Principles Quiz', questions: 10, url: '#' }
                ]
            }
        ]);

        console.log(`✅ ${courses.length} demo courses created`);

        console.log('\n🎉 Database seeded successfully!');
        console.log('\n📝 Demo Credentials:');
        console.log('   Learner  - username: learner1, password: pass123');
        console.log('   Instructor - username: instructor1, password: pass123');
        console.log('   Admin    - username: admin, password: admin123');

        process.exit(0);
    } catch (error) {
        console.error('❌ Seed error:', error);
        process.exit(1);
    }
};

seedDatabase();
