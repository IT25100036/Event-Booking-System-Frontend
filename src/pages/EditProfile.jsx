import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Phone, Calendar, MapPin, Check, X } from 'lucide-react';
import './Profile.css'; // Reuse the profile styles

const EditProfile = () => {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    phone: user?.phoneNumber || '',
    dob: user?.dateOfBirth || '',
    address: user?.address || ''
  });

  const handleChange = (e) => {
    if (e.target.name === 'dob') {
      let val = e.target.value.replace(/\D/g, '');
      if (val.length > 8) val = val.slice(0, 8);

      if (val.length >= 2) {
        let month = parseInt(val.slice(0, 2), 10);
        if (month > 12) val = '12' + val.slice(2);
        if (month === 0) val = '01' + val.slice(2);
      }

      if (val.length >= 4) {
        let day = parseInt(val.slice(2, 4), 10);
        if (day > 31) val = val.slice(0, 2) + '31' + val.slice(4);
        if (day === 0) val = val.slice(0, 2) + '01' + val.slice(4);
      }

      if (val.length === 8) {
        let year = parseInt(val.slice(4, 8), 10);
        const currentYear = new Date().getFullYear();
        if (year > currentYear) {
          val = val.slice(0, 4) + currentYear.toString();
        } else if (year < 1900) {
          val = val.slice(0, 4) + '1900';
        }
      }

      if (val.length >= 5) {
        val = val.slice(0, 2) + '/' + val.slice(2, 4) + '/' + val.slice(4);
      } else if (val.length >= 3) {
        val = val.slice(0, 2) + '/' + val.slice(2);
      }
      setFormData({ ...formData, dob: val });
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (updateProfile) {
      updateProfile({
        name: formData.fullName,
        phoneNumber: formData.phone,
        dateOfBirth: formData.dob,
        address: formData.address
      });
    }
    navigate('/profile');
  };

  if (!user) return <div className="page-wrapper container"><p style={{ textAlign: 'center', marginTop: '2rem' }}>Please login to view this page.</p></div>;

  return (
    <div className="profile-container">
      <motion.div 
        className="profile-content-section glass-panel"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h3 className="profile-section-title">Edit Customer Details</h3>
        
        <form 
          onSubmit={handleSubmit}
          className="profile-form"
        >
          <div className="profile-grid">
            <div className="form-group">
              <label className="form-label"><User size={16} style={{ display: 'inline', marginRight: '5px' }} /> Full Name</label>
              <input type="text" name="fullName" className="form-control" value={formData.fullName} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label"><Phone size={16} style={{ display: 'inline', marginRight: '5px' }} /> Phone Number</label>
              <input type="tel" name="phone" className="form-control" value={formData.phone} onChange={handleChange} placeholder="(555) 555-5555" />
            </div>
            <div className="form-group">
              <label className="form-label"><Calendar size={16} style={{ display: 'inline', marginRight: '5px' }} /> Date of Birth</label>
              <input type="text" inputMode="numeric" name="dob" className="form-control" value={formData.dob} onChange={handleChange} placeholder="MM/DD/YYYY" />
            </div>
            <div className="form-group full-width">
              <label className="form-label"><MapPin size={16} style={{ display: 'inline', marginRight: '5px' }} /> Address</label>
              <input type="text" name="address" className="form-control" value={formData.address} onChange={handleChange} placeholder="123 Main St, City, Country" />
            </div>
          </div>
          <div className="profile-form-actions">
            <button type="button" className="profile-btn-cancel" onClick={() => navigate('/profile')}>
              <X size={18} style={{ display: 'inline', marginRight: '5px', verticalAlign: 'text-bottom' }} /> Cancel
            </button>
            <button type="submit" className="profile-btn-save">
              <Check size={18} style={{ display: 'inline', marginRight: '5px', verticalAlign: 'text-bottom' }} /> Save Changes
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default EditProfile;
