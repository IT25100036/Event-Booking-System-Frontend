import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, Ticket, Bell, Star, CalendarCheck, Headset, Home, CreditCard } from 'lucide-react';
import { motion } from 'framer-motion';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="glass-nav navbar">
      <div className="container navbar-container">
        <Link to="/" className="navbar-logo">
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="logo-wrapper"
          >
            <div className="logo-icon">
              <Ticket size={24} fill="currentColor" />
            </div>
            <span className="logo-text">
              Ticket<span className="text-white">Pro</span>
            </span>
          </motion.div>
        </Link>

        <ul className="navbar-links">
          <li>
            <Link to="/" title="Home" className={isActive('/') ? 'active' : ''}>
              <Home size={20} />
            </Link>
          </li>
          <li>
            <Link to="/events" title="Events" className={isActive('/events') ? 'active' : ''}>
              <Ticket size={20} />
            </Link>
          </li>
          {user && (
            <li>
              <Link to="/history" title="History" className={isActive('/history') ? 'active' : ''}>
                <CalendarCheck size={20} />
              </Link>
            </li>
          )}
          {user && (
            <li>
              <Link to="/payments" title="Payments" className={isActive('/payments') ? 'active' : ''}>
                <CreditCard size={20} />
              </Link>
            </li>
          )}
          <li>
            <Link to="/reviews" title="Reviews" className={isActive('/reviews') ? 'active' : ''}>
              <Star size={20} />
            </Link>
          </li>
          {user && (
            <li>
              <Link to="/notifications" title="Notifications" className={isActive('/notifications') ? 'active' : ''}>
                <Bell size={20} />
              </Link>
            </li>
          )}
          <li>
            <Link to="/support" title="Support Desk" className={isActive('/support') ? 'active' : ''}>
              <Headset size={20} />
            </Link>
          </li>
          {user?.role === 'ADMIN' && (
            <li>
              <Link to="/admin" title="Admin Dashboard" className={isActive('/admin') ? 'active' : ''}>
                <User size={20} />
              </Link>
            </li>
          )}
        </ul>

        <div className="navbar-auth">
          {!user ? (
            <>
              <Link to="/login" className="btn-outline">Login</Link>
              <Link to="/register" className="btn-primary">Register</Link>
            </>
          ) : (
            <div className="user-menu">
              <Link to="/profile" className="user-profile-link">
                {user.avatar || user.profileImage ? (
                  <img src={user.avatar || user.profileImage} alt={user.fullName || user.name} className="user-avatar" />
                ) : (
                  <div className="user-avatar initials-avatar">
                    {(() => {
                      const displayName = user?.name || user?.fullName || user?.email || "Guest";
                      return displayName.split(" ").map(word => word[0]).join("").toUpperCase().slice(0, 2);
                    })()}
                  </div>
                )}
                <span className="user-name">
                  {(user?.name || user?.fullName || user?.email || "Guest").split(' ')[0]}
                </span>
              </Link>
              <button onClick={handleLogout} className="btn-outline logout-btn">
                <LogOut size={16} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
