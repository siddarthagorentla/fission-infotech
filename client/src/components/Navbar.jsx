import { Link, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import AuthContext from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const onLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <div className="container nav-content">
                <Link to="/" className="logo">EventMini</Link>
                <div className="nav-links">
                    <Link to="/" className="nav-link">Events</Link>
                    {user ? (
                        <>
                            <Link to="/create-event" className="nav-link">Create Event</Link>
                            <Link to="/dashboard" className="nav-link">My Dashboard</Link>
                            <span className="nav-link" style={{ color: 'var(--primary)' }}>Hi, {user.name}</span>
                            <button onClick={onLogout} className="btn btn-secondary">Logout</button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="nav-link">Login</Link>
                            <Link to="/register" className="btn btn-primary">Sign Up</Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
