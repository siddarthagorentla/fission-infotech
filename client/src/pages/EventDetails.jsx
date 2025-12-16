import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { API_URL, SERVER_URL } from '../config';

const EventDetails = () => {
    const { id } = useParams();
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [rsvpLoading, setRsvpLoading] = useState(false);

    useEffect(() => {
        const fetchEvent = async () => {
            try {
                const { data } = await axios.get(`${API_URL}/events`);
                const found = data.find(e => e._id === id);
                if (found) setEvent(found);
                else setError('Event not found');
            } catch (error) {
                setError('Failed to fetch event');
            } finally {
                setLoading(false);
            }
        };
        fetchEvent();
    }, [id]);

    const handleRSVP = async () => {
        if (!user) {
            navigate('/login');
            return;
        }
        setRsvpLoading(true);
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const isJoined = event.attendees.includes(user._id);

            if (isJoined) {
                await axios.delete(`${API_URL}/events/${id}/rsvp`, config);
            } else {
                await axios.post(`${API_URL}/events/${id}/rsvp`, {}, config);
            }

            const { data } = await axios.get(`${API_URL}/events`);
            setEvent(data.find(e => e._id === id));
        } catch (error) {
            alert(error.response?.data?.message || 'Action failed');
        } finally {
            setRsvpLoading(false);
        }
    };

    const handleDelete = async () => {
        if (window.confirm('Are you sure you want to delete this event?')) {
            try {
                const config = { headers: { Authorization: `Bearer ${user.token}` } };
                await axios.delete(`${API_URL}/events/${id}`, config);
                navigate('/');
            } catch (error) {
                alert(error.response?.data?.message);
            }
        }
    };

    if (loading) return <div className="container" style={{ paddingTop: '50px' }}>Loading...</div>;
    if (error) return <div className="container" style={{ paddingTop: '50px' }}>{error}</div>;
    if (!event) return null;

    const isOwner = user && event.organizer._id === user._id;
    const isJoined = user && event.attendees.includes(user._id);
    const filled = event.attendees.length;
    const isFull = filled >= event.capacity;

    // Image handling
    const imageUrl = event.image
        ? `${SERVER_URL}/${event.image.replace(/\\/g, '/')}`
        : 'https://via.placeholder.com/800x400';

    return (
        <div className="container" style={{ padding: '40px 20px' }}>
            <Link to="/" className="btn btn-secondary" style={{ marginBottom: '20px' }}>← Back to events</Link>

            <div className="details-hero">
                <img src={imageUrl} alt={event.title} />
                <div className="details-overlay">
                    <h1 style={{ fontSize: '3rem', marginBottom: '10px' }}>{event.title}</h1>
                    <div style={{ display: 'flex', gap: '20px' }}>
                        <span>📅 {new Date(event.date).toLocaleDateString()} at {event.time}</span>
                        <span>📍 {event.location}</span>
                    </div>
                </div>
            </div>

            <div className="details-content">
                <div>
                    <h2 style={{ marginBottom: '20px' }}>About this Event</h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: '40px' }}>
                        {event.description}
                    </p>

                    <h3 style={{ marginBottom: '15px' }}>Organizer</h3>
                    <p className="card" style={{ display: 'inline-block' }}>{event.organizer.name}</p>
                </div>

                <div className="card" style={{ height: 'fit-content' }}>
                    <h3 style={{ marginBottom: '20px' }}>RSVP Stuff</h3>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                        <span>Capacity</span>
                        <span>{event.capacity}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                        <span>Spots Filled</span>
                        <span>{filled}</span>
                    </div>

                    <div style={{ marginBottom: '20px', height: '10px', background: 'rgba(255,255,255,0.1)', borderRadius: '5px', overflow: 'hidden' }}>
                        <div style={{
                            width: `${(filled / event.capacity) * 100}%`,
                            height: '100%',
                            background: isFull ? 'var(--danger)' : 'var(--accent)',
                            transition: 'width 0.3s'
                        }}></div>
                    </div>

                    {!isOwner ? (
                        <button
                            onClick={handleRSVP}
                            disabled={rsvpLoading || (!isJoined && isFull)}
                            className={`btn btn-full ${isJoined ? 'btn-danger' : 'btn-primary'}`}
                        >
                            {rsvpLoading ? 'Processing...' : isJoined ? 'Leave Event' : isFull ? 'Event Full' : 'Join Event'}
                        </button>
                    ) : (
                        <div style={{ textAlign: 'center', color: 'var(--text-accent)' }}>You are hosting this event</div>
                    )}

                    {isOwner && (
                        <div style={{ marginTop: '10px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                            <Link to={`/events/${id}/edit`} className="btn btn-secondary btn-full" style={{ textAlign: 'center', justifyContent: 'center' }}>
                                Edit
                            </Link>
                            <button onClick={handleDelete} className="btn btn-secondary btn-full" style={{ background: 'rgba(255,118,117,0.1)', color: 'var(--danger)', borderColor: 'var(--danger)' }}>
                                Delete
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default EventDetails;
