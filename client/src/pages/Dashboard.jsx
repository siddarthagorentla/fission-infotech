import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import EventCard from '../components/EventCard';
import { API_URL } from '../config';

const Dashboard = () => {
    const { user } = useContext(AuthContext);
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUserData = async () => {
            if (!user) return;
            try {
                // Fetch all events and filter client side for simplicity 
                // (Ideally backend should have /events/my-events and /events/attending)
                const { data } = await axios.get(`${API_URL}/events`);
                setEvents(data);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        fetchUserData();
    }, [user]);

    if (loading) return <div className="container" style={{ paddingTop: '50px' }}>Loading...</div>;

    const myEvents = events.filter(e => e.organizer._id === user._id || e.organizer === user._id);
    const attendingEvents = events.filter(e => e.attendees.includes(user._id));

    return (
        <div className="container" style={{ padding: '40px 20px' }}>
            <h1 style={{ marginBottom: '30px' }}>My Dashboard</h1>

            <section style={{ marginBottom: '50px' }}>
                <h2 style={{ marginBottom: '20px', color: 'var(--primary)' }}>Events I'm Hosting</h2>
                {myEvents.length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)' }}>You haven't created any events yet.</p>
                ) : (
                    <div className="grid-events">
                        {myEvents.map(event => <EventCard key={event._id} event={event} />)}
                    </div>
                )}
            </section>

            <section>
                <h2 style={{ marginBottom: '20px', color: 'var(--accent)' }}>Events I'm Attending</h2>
                {attendingEvents.length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)' }}>You haven't joined any events yet.</p>
                ) : (
                    <div className="grid-events">
                        {attendingEvents.map(event => <EventCard key={event._id} event={event} />)}
                    </div>
                )}
            </section>
        </div>
    );
};

export default Dashboard;
