const mongoose = require('mongoose');
const { Schema } = mongoose;

const subscriptionSchema = new Schema({
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        trim: true,
        lowercase: true,
    },
    phone: {
        type: String,
        trim: true,
    },
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true,
    },
    domain: {
        type: String,
        required: [true, 'Merchand Id is required'],
        trim: true,
    },
    merchand_id: {
        type: Object,
        required: [true, 'Merchand Id is required'],
        trim: true,
    },
    terms_conditions: {
        type: Boolean,
        required: [true, 'Accept Terms is required'],
    },
    source: {
        type: String,
        required: [true, 'Registration source is required'],
        enum: ['website', 'social_media', 'event', 'chatbot', 'other'],
        default: 'website',
    },
    last_date: {
        type: Date,
        default: Date.now,
    }
}, { timestamps: true });

module.exports = mongoose.model('Subscription', subscriptionSchema);
