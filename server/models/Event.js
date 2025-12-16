const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    date: { type: Date, required: true }, // Date object ensures proper sorting/filtering
    time: { type: String, required: true }, // Keep time separate for UI simplicity or merge into date
    location: { type: String, required: true },
    capacity: { type: Number, required: true },
    image: { type: String }, // URL or Path
    organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    attendees: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, {
    timestamps: true,
    optimisticConcurrency: true // Helps with versioning
});

// Create a version key for optimistic concurrency control (though we'll use atomic operators mostly)
// Mongoose enables versioning (__v) by default.

const Event = mongoose.model('Event', eventSchema);

module.exports = Event;
