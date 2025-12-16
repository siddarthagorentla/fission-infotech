import { useState, useEffect, useContext } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { API_URL } from '../config';

const EditEvent = () => {
    const { id } = useParams();
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        title: '', description: '', date: '', time: '', location: '', capacity: ''
    });

    useEffect(() => {
        const fetchEvent = async () => {
            try {
                const { data } = await axios.get(`${API_URL}/events`);
                const event = data.find(e => e._id === id);
                if (event) {
                    // Check ownership
                    if (event.organizer._id !== user._id) {
                        navigate('/');
                        return;
                    }

                    // Format date for input
                    const dateStr = new Date(event.date).toISOString().split('T')[0];
                    setFormData({
                        title: event.title,
                        description: event.description,
                        date: dateStr,
                        time: event.time,
                        location: event.location,
                        capacity: event.capacity
                    });
                }
            } catch (error) {
                setError('Failed to fetch event');
            } finally {
                setLoading(false);
            }
        };
        fetchEvent();
    }, [id, user, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const config = {
                headers: { Authorization: `Bearer ${user.token}` }
            };
            await axios.put(`${API_URL}/events/${id}`, formData, config);
            navigate(`/events/${id}`);
        } catch (error) {
            setError(error.response?.data?.message || 'Update failed');
        }
    };

    if (loading) return <div className="container">Loading...</div>;

    return (
        <div className="container" style={{ padding: '40px 20px', maxWidth: '600px' }}>
            <h1 style={{ marginBottom: '30px', textAlign: 'center' }}>Edit Event</h1>
            {error && <div style={{ color: 'var(--danger)', marginBottom: '15px' }}>{error}</div>}

            <form onSubmit={handleSubmit} className="card">
                <div className="input-group">
                    <label className="input-label">Event Title</label>
                    <input
                        type="text" className="input-control" required
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    />
                </div>

                <div className="input-group">
                    <label className="input-label">Description</label>
                    <textarea
                        className="input-control" required rows="4"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    ></textarea>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div className="input-group">
                        <label className="input-label">Date</label>
                        <input
                            type="date" className="input-control" required
                            value={formData.date}
                            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        />
                    </div>
                    <div className="input-group">
                        <label className="input-label">Time</label>
                        <input
                            type="time" className="input-control" required
                            value={formData.time}
                            onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                        />
                    </div>
                </div>

                <div className="input-group">
                    <label className="input-label">Location</label>
                    <input
                        type="text" className="input-control" required
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    />
                </div>

                <div className="input-group">
                    <label className="input-label">Capacity</label>
                    <input
                        type="number" className="input-control" required min="1"
                        value={formData.capacity}
                        onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                    />
                </div>

                <button type="submit" className="btn btn-primary btn-full">Update Event</button>
            </form>
        </div>
    );
};

export default EditEvent;
