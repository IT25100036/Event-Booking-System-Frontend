import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import './Register.css';

const Register = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    dob: '',
    address: ''
  });
  const [error, setError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!formData.fullName || !formData.email || !formData.password || !formData.confirmPassword) {
      setError('Please fill in all required fields');
      return;
    }
    
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    const result = await register(formData);
    if (result.success) {
      setIsSuccess(true);
    } else {
      setError(result.message || 'Registration failed. Please try again.');
    }
  };

  if (isSuccess) {
    return (
      <div className="page-wrapper" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', paddingBottom: '2rem' }}>
        <motion.div 
          className="glass-panel" 
          style={{ width: '100%', maxWidth: '500px', padding: '3rem 2.5rem', textAlign: 'center' }}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <motion.div 
            style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem', color: '#10b981' }}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 10, delay: 0.1 }}
          >
            <CheckCircle size={64} />
          </motion.div>
          <h2 className="text-primary font-bold" style={{ fontSize: '2rem', marginBottom: '1rem' }}>Registration Successful!</h2>
          <p className="text-secondary" style={{ marginBottom: '2rem', fontSize: '1.1rem', lineHeight: '1.6' }}>Your account has been created successfully. Welcome to TicketPro! You can now start booking your favorite events.</p>
          <button 
            className="btn-primary" 
            style={{ width: '100%', padding: '1rem', fontSize: '1.1rem', fontWeight: 'bold' }}
            onClick={() => navigate('/events')}
          >
            Explore Events
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="page-wrapper" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', paddingBottom: '2rem' }}>
      <motion.div 
        className="glass-panel" 
        style={{ width: '100%', maxWidth: '600px', padding: '2.5rem' }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h2 className="text-primary font-bold text-center" style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Create Account</h2>
        <p className="text-secondary text-center" style={{ marginBottom: '2rem' }}>Join us to book your favorite events</p>
        
        {error && <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger-color)', padding: '0.75rem', borderRadius: '8px', marginBottom: '1.5rem', border: '1px solid var(--danger-color)', textAlign: 'center' }}>{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input type="text" name="fullName" className="form-control" value={formData.fullName} onChange={handleChange} placeholder="John Doe" />
            </div>
            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <input type="email" name="email" className="form-control" value={formData.email} onChange={handleChange} placeholder="user@example.com" />
            </div>
            <div className="form-group">
              <label className="form-label">Password *</label>
              <input type="password" name="password" className="form-control" value={formData.password} onChange={handleChange} placeholder="••••••••" />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm Password *</label>
              <input type="password" name="confirmPassword" className="form-control" value={formData.confirmPassword} onChange={handleChange} placeholder="••••••••" />
            </div>
            <div className="form-group">
              <label className="form-label">Phone Number (Optional)</label>
              <input type="tel" name="phone" className="form-control" value={formData.phone} onChange={handleChange} placeholder="0771234567" />
            </div>
            <div className="form-group">
              <label className="form-label">Date of Birth (Optional)</label>
              <input type="text" inputMode="numeric" name="dob" className="form-control" value={formData.dob} onChange={handleChange} placeholder="MM/DD/YYYY" />
            </div>
          </div>
          <div className="form-group" style={{ marginBottom: '2rem' }}>
            <label className="form-label">Address (Optional)</label>
            <input type="text" name="address" className="form-control" value={formData.address} onChange={handleChange} placeholder="123 Main St, City" />
          </div>
          
          <button type="submit" className="btn-primary" style={{ width: '100%' }}>Register</button>
        </form>
        
        <div style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--text-secondary)' }}>
          Already have an account? <Link to="/login" className="text-primary" style={{ textDecoration: 'none', fontWeight: 'bold' }}>Login</Link>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;
