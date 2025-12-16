const Event = require('../models/Event');

// @desc    Get all events
// @route   GET /api/events
// @access  Public
const getEvents = async (req, res) => {
    try {
        // Optional: Filter by category or date if query params exist (Bonus)
        const events = await Event.find({}).sort({ date: 1 }).populate('organizer', 'name email');
        res.status(200).json(events);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create new event
// @route   POST /api/events
// @access  Private
const createEvent = async (req, res) => {
    const { title, description, date, time, location, capacity } = req.body;
    let image = '';

    if (req.file) {
        image = req.file.path; // Store local path. In prod, this should be a cloud URL.
    }

    if (!title || !description || !date || !time || !location || !capacity) {
        return res.status(400).json({ message: 'Please add all fields' });
    }

    try {
        const event = await Event.create({
            title,
            description,
            date,
            time,
            location,
            capacity,
            image,
            organizer: req.user.id
        });
        res.status(201).json(event);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Update event
// @route   PUT /api/events/:id
// @access  Private (Owner only)
const updateEvent = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        // Check user
        if (event.organizer.toString() !== req.user.id) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        const updatedEvent = await Event.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
        });

        res.status(200).json(updatedEvent);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete event
// @route   DELETE /api/events/:id
// @access  Private (Owner only)
const deleteEvent = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        // Check user
        if (event.organizer.toString() !== req.user.id) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        await event.deleteOne();

        res.status(200).json({ id: req.params.id });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    RSVP to an event
// @route   POST /api/events/:id/rsvp
// @access  Private
const rsvpEvent = async (req, res) => {
    try {
        // Use a loop to handle optimistic concurrency retries (simplified here)
        // or just rely on the user to retry if they get a 409 Conflict.
        // We will return 409 if version error occurs.

        const event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        // 1. Check if user already RSVP'd
        if (event.attendees.includes(req.user.id)) {
            return res.status(400).json({ message: 'You have already RSVPd to this event' });
        }

        // 2. Check Capacity
        if (event.attendees.length >= event.capacity) {
            return res.status(400).json({ message: 'Event is fully booked' });
        }

        // 3. Add User
        event.attendees.push(req.user.id);

        // 4. Save with Version Check (Mongoose default)
        // If the document was modified by someone else between find and save, 
        // __v will prevent overwrite and throw VersionError.
        await event.save();

        res.status(200).json(event);

    } catch (error) {
        if (error.name === 'VersionError') {
            return res.status(409).json({ message: 'Concurrency conflict. Please try again.' });
        }
        res.status(500).json({ message: error.message });
    }
};

// @desc    Cancel RSVP
// @route   DELETE /api/events/:id/rsvp
// @access  Private
const cancelRsvp = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        // Check if user is in list
        if (!event.attendees.includes(req.user.id)) {
            return res.status(400).json({ message: 'You have not RSVPd to this event' });
        }

        // Remove user
        event.attendees = event.attendees.filter(
            (attendee) => attendee.toString() !== req.user.id
        );

        await event.save();
        res.status(200).json(event);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}


module.exports = {
    getEvents,
    createEvent,
    updateEvent,
    deleteEvent,
    rsvpEvent,
    cancelRsvp
};
