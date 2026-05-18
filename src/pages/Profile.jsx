import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Edit2, User, Mail, Phone, Calendar, MapPin, Trash2 } from 'lucide-react';
import './Profile.css';

const Profile = () => {
  const { user, deleteAccount } = useAuth();
  const navigate = useNavigate();

  const handleDeleteAccount = () => {
    if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      if (deleteAccount) {
        deleteAccount();
        navigate('/register');
      }
    }
  };

  if (!user) return <div className="page-wrapper container"><p style={{ textAlign: 'center', marginTop: '2rem' }}>Please login to view profile.</p></div>;

  return (
    <div className="profile-container">
      <motion.div 
        className="profile-header glass-panel"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="profile-user-info">
          <div className="profile-avatar-wrapper">
            <img src={user.avatar || `https://ui-avatars.com/api/?name=${user.name}&background=random`} alt="Profile" className="profile-avatar" />
          </div>
          <div className="profile-details">
            <h2>{user.name}</h2>
            <p>{user.email}</p>
            <span className="profile-role-badge">
              {user.role}
            </span>
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <button 
            className="profile-edit-btn"
            onClick={() => navigate('/edit-profile')}
          >
            <Edit2 size={18} /> Edit Profile
          </button>
          
          <button 
            onClick={handleDeleteAccount}
            style={{
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#ef4444',
              padding: '0.75rem 1.5rem',
              borderRadius: '8px',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
            onMouseOver={(e) => { e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseOut={(e) => { e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'; e.currentTarget.style.transform = 'translateY(0)'; }}
          >
            <Trash2 size={18} /> Delete Account
          </button>
        </div>
      </motion.div>

      <motion.div 
        className="profile-content-section glass-panel"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <h3 className="profile-section-title">Personal Information</h3>
        
        <div className="profile-grid">
          <div className="profile-field-view">
            <p className="profile-field-label"><User size={16} style={{ display: 'inline', marginRight: '5px' }} /> Full Name</p>
            <div className="profile-field-value">{user.name}</div>
          </div>
          <div className="profile-field-view">
            <p className="profile-field-label"><Mail size={16} style={{ display: 'inline', marginRight: '5px' }} /> Email Address</p>
            <div className="profile-field-value">{user.email}</div>
          </div>
          <div className="profile-field-view">
            <p className="profile-field-label"><Phone size={16} style={{ display: 'inline', marginRight: '5px' }} /> Phone Number</p>
            <div className="profile-field-value" style={{ color: user.phoneNumber ? '#fff' : 'rgba(255,255,255,0.4)', fontStyle: user.phoneNumber ? 'normal' : 'italic' }}>
              {user.phoneNumber || 'Not provided'}
            </div>
          </div>
          <div className="profile-field-view">
            <p className="profile-field-label"><Calendar size={16} style={{ display: 'inline', marginRight: '5px' }} /> Date of Birth</p>
            <div className="profile-field-value" style={{ color: user.dateOfBirth ? '#fff' : 'rgba(255,255,255,0.4)', fontStyle: user.dateOfBirth ? 'normal' : 'italic' }}>
              {user.dateOfBirth || 'Not provided'}
            </div>
          </div>
          <div className="profile-field-view full-width">
            <p className="profile-field-label"><MapPin size={16} style={{ display: 'inline', marginRight: '5px' }} /> Address</p>
            <div className="profile-field-value" style={{ color: user.address ? '#fff' : 'rgba(255,255,255,0.4)', fontStyle: user.address ? 'normal' : 'italic' }}>
              {user.address || 'Not provided'}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Profile;
