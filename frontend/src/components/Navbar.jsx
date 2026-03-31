import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="navbar-logo">
          <div className="logo-icon">🧠</div>
          <span className="logo-text">InterviewPrep AI</span>
        </NavLink>

        {user ? (
          <>
            <div className="navbar-links">
              <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Dashboard</NavLink>
              <NavLink to="/aptitude" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Aptitude</NavLink>
              <NavLink to="/gd" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>GD Simulator</NavLink>
              <NavLink to="/hr" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>HR Interview</NavLink>
              <NavLink to="/results" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Results</NavLink>
            </div>
            <div className="nav-user">
              <div className="nav-avatar">{user.name?.[0]?.toUpperCase() || 'U'}</div>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{user.name}</span>
              <button className="btn btn-secondary btn-sm" onClick={handleLogout}>Logout</button>
            </div>
          </>
        ) : (
          <div className="navbar-links">
            <NavLink to="/login" className="nav-link">Login</NavLink>
            <NavLink to="/signup" className="nav-btn">Get Started</NavLink>
          </div>
        )}
      </div>
    </nav>
  );
}
