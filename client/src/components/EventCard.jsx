import { Link } from 'react-router-dom';
import { SERVER_URL } from '../config';

const EventCard = ({ event }) => {
    // Calculate spots
    const filled = event.attendees ? event.attendees.length : 0;
    const isFull = filled >= event.capacity;

    // Format date
    const date = new Date(event.date).toLocaleDateString('en-US', {
        weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
    });

    // Image URL handling
    const imageUrl = event.image
        ? `${SERVER_URL}/${event.image.replace(/\\/g, '/')}`
        : 'https://via.placeholder.com/300x200?text=No+Image';

    return (
        <div className="card">
            <img src={imageUrl} alt={event.title} className="event-image" />
            <div className="event-date">{date} • {event.time}</div>
            <h3 className="event-title">{event.title}</h3>
            <p className="event-info">📍 {event.location}</p>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                <span className={`status-badge ${isFull ? 'full' : 'open'}`}>
                    {isFull ? 'Sold Out' : `${event.capacity - filled} spots left`}
                </span>
                <Link to={`/events/${event._id}`} className="btn btn-secondary">
                    View Details
                </Link>
            </div>
        </div>
    );
};

export default EventCard;
