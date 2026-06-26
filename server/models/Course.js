const mongoose = require('mongoose');

const materialSchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ['video', 'text', 'audio', 'mcq', 'pdf'],
        required: true
    },
    title: {
        type: String,
        required: true
    },
    duration: String,
    questions: Number,
    url: String,
    content: String // For text materials
});

const courseSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Course title is required'],
        trim: true
    },
    description: {
        type: String,
        required: [true, 'Course description is required']
    },
    instructor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    instructorName: String, // Denormalized for performance
    price: {
        type: Number,
        required: [true, 'Course price is required'],
        min: 0
    },
    duration: {
        type: String,
        required: true
    },
    level: {
        type: String,
        enum: ['Beginner', 'Intermediate', 'Advanced'],
        default: 'Beginner'
    },
    thumbnail: {
        type: String,
        default: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400'
    },
    materials: [materialSchema],
    enrolled: {
        type: Number,
        default: 0
    },
    rating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
    },
    isApproved: {
        type: Boolean,
        default: true // Auto-approve for now
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Index for search
courseSchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('Course', courseSchema);
