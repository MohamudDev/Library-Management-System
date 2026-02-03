import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';
import { FaBookOpen, FaSignOutAlt, FaChartLine, FaMoon, FaSun } from 'react-icons/fa';

const Header = () => {
    const { user, logout } = useContext(AuthContext);
    const { theme, toggleTheme } = useContext(ThemeContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <header style={{
            background: 'var(--glass)',
            backdropFilter: 'blur(10px)',
            borderBottom: '1px solid var(--glass-border)',
            position: 'sticky',
            top: 0,
            zIndex: 100,
            transition: 'background 0.3s ease'
        }}>
            <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '80px' }}>
                <Link to="/" style={{ fontSize: '1.5rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'linear-gradient(to right, var(--primary), var(--secondary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                    <FaBookOpen style={{ color: 'var(--primary)', fontSize: '2rem' }} />
                    Group I
                </Link>

                <nav style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
                    <button
                        onClick={toggleTheme}
                        className="btn btn-secondary"
                        style={{ padding: '0.5rem', fontSize: '1.2rem', color: theme === 'dark' ? '#fbbf24' : '#4f46e5' }}
                        title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                    >
                        {theme === 'dark' ? <FaSun /> : <FaMoon />}
                    </button>

                    {user ? (
                        <>
                            {(user.role === 'librarian' || user.role === 'superadmin') && (
                                <>
                                    <Link to="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <FaChartLine /> Dashboard
                                    </Link>
                                    <Link to="/admin/books">Manage Books</Link>
                                    <Link to="/admin/transactions">Circulation</Link>
                                </>
                            )}
                            <Link to="/books">Home</Link>
                            {user.role === 'member' && <Link to="/my-books">My Books</Link>}

                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginLeft: '1rem' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', fontSize: '0.9rem' }}>
                                    <span style={{ fontWeight: 'bold' }}>{user.name}</span>
                                    <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'capitalize' }}>{user.role}</span>
                                </div>
                                <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: '0.5rem' }}>
                                    <FaSignOutAlt />
                                </button>
                            </div>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="btn btn-primary">Login</Link>
                            <Link to="/register" className="btn btn-secondary">Register</Link>
                        </>
                    )}
                </nav>
            </div>
        </header>
    );
};

export default Header;
