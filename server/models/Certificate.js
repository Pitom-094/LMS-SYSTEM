
const mongoose = require('mongoose');

const certificateSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: true
    },
    userName: {
        type: String,
        required: true
    },
    courseName: {
        type: String,
        required: true
    },
    certificateNumber: {
        type: String,
        required: true,
        unique: true,
        default: function () {
            return `LMS-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
        }
    },
    issueDate: {
        type: Date,
        default: Date.now
    },
    downloadURL: String
}, {
    timestamps: true
});

module.exports = mongoose.model('Certificate', certificateSchema);
