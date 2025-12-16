import { useState, useEffect } from 'react';
import axios from 'axios';
import EventCard from '../components/EventCard';
import { API_URL } from '../config';

const Home = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                const { data } = await axios.get(`${API_URL}/events`);
                setEvents(data);
            } catch (error) {
                console.error('Error fetching events:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchEvents();
    }, []);

    // Derived state for filtered events
    const filteredEvents = events.filter(event => {
        const term = searchTerm.toLowerCase();
        return event.title.toLowerCase().includes(term) ||
            event.location.toLowerCase().includes(term);
    });

    if (loading) return <div className="container" style={{ paddingTop: '50px' }}>Loading amazing events...</div>;

    return (
        <div className="container" style={{ padding: '40px 20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px', flexWrap: 'wrap', gap: '20px' }}>
                <div>
                    <h1 style={{ fontSize: '2.5rem', marginBottom: '10px' }}>Discover Events</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>Join the community and explore upcoming gatherings.</p>
                </div>
                <div style={{ flex: '0 0 300px' }}>
                    <input
                        type="text"
                        placeholder="Search events by title or location..."
                        className="input-control"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {filteredEvents.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '50px', color: 'var(--text-secondary)' }}>
                    {searchTerm ? 'No events match your search.' : 'No events found. Be the first to create one!'}
                </div>
            ) : (
                <div className="grid-events">
                    {filteredEvents.map((event) => (
                        <EventCard key={event._id} event={event} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default Home;
