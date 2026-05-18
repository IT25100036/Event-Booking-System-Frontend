import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import './Login.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const [showSuccess, setShowSuccess] = useState(false);
  const [loginRole, setLoginRole] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    const result = await login(email, password);
    if (result.success) {
      setLoginRole(result.role);
      setShowSuccess(true);
    } else {
      setError(result.message);
    }
  };

  const handleSuccessOk = () => {
    setShowSuccess(false);
    if (loginRole === 'ADMIN') {
      navigate('/admin');
    } else {
      navigate('/events');
    }
  };

  return (
    <div className="page-wrapper" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <motion.div 
        className="glass-panel" 
        style={{ width: '100%', maxWidth: '450px', padding: '2.5rem' }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h2 className="text-primary font-bold text-center" style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Welcome Back</h2>
        <p className="text-secondary text-center" style={{ marginBottom: '2rem' }}>Login to book your tickets</p>
        
        {error && <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger-color)', padding: '0.75rem', borderRadius: '8px', marginBottom: '1.5rem', border: '1px solid var(--danger-color)', textAlign: 'center' }}>{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input 
              type="email" 
              className="form-control" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@example.com"
            />
          </div>
          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label className="form-label">Password</label>
            <input 
              type="password" 
              className="form-control" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
            <div className="forgot-password-container">
              <Link to="/forgot-password" name="forgot-password-link" id="forgot-password-link" className="forgot-password-link">
                Forgot Password?
              </Link>
            </div>
          </div>
          <button type="submit" className="btn-primary" style={{ width: '100%' }}>Login</button>
        </form>
        
        <div style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--text-secondary)' }}>
          Don't have an account? <Link to="/register" className="text-primary" style={{ textDecoration: 'none', fontWeight: 'bold' }}>Register</Link>
        </div>
      </motion.div>

      {showSuccess && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15, 23, 42, 0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          backdropFilter: 'blur(8px)'
        }}>
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-panel"
            style={{
              padding: '3rem',
              textAlign: 'center',
              maxWidth: '400px',
              width: '90%',
              border: '1px solid rgba(249, 115, 22, 0.3)'
            }}
          >
            <h2 className="text-primary font-bold" style={{ fontSize: '1.8rem', marginBottom: '1rem', color: 'var(--primary-accent)' }}>
              {loginRole === 'ADMIN' ? 'Admin Logged In' : 'Logged In Successfully!'}
            </h2>
            <p className="text-secondary" style={{ marginBottom: '2rem', fontSize: '1.1rem' }}>
              Welcome back to TicketPro.
            </p>
            <button className="btn-primary" onClick={handleSuccessOk} style={{ width: '100%' }}>
              OK
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Login;
