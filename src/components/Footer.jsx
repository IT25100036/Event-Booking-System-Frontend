import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="premium-footer">
      <div className="container" style={{ padding: '60px 80px', textAlign: 'left' }}>
        <div className="footer-grid">
          
          {/* Section 1: About TicketPro */}
          <div>
            <h3 className="font-bold text-white" style={{ fontSize: '1.5rem', marginBottom: '20px' }}>TicketPro</h3>
            <p className="text-secondary" style={{ lineHeight: '1.6', margin: 0, maxWidth: '320px', textAlign: 'left', wordBreak: 'normal' }}>
              TicketPro is your premium destination for booking events, concerts, and experiences across Sri Lanka.
            </p>
          </div>

          {/* Section 2: Quick Links */}
          <div>
            <h4 className="font-bold text-white" style={{ fontSize: '1.25rem', marginBottom: '20px' }}>Quick Links</h4>
            <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '12px', margin: 0 }}>
              <li><Link to="/" className="footer-link">Home</Link></li>
              <li><Link to="/events" className="footer-link">Events</Link></li>
              <li><Link to="/history" className="footer-link">My Bookings</Link></li>
              <li><Link to="/reviews" className="footer-link">Reviews</Link></li>
              <li><Link to="/notifications" className="footer-link">Notifications</Link></li>
            </ul>
          </div>

          {/* Section 3: Contact Info */}
          <div>
            <h4 className="font-bold text-white" style={{ fontSize: '1.25rem', marginBottom: '20px' }}>Contact Info</h4>
            <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '16px', margin: 0 }}>
              <li style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--text-secondary)' }}>
                <Mail size={18} className="text-primary" />
                <a href="mailto:ahilanahilan925@gmail.com" className="footer-link" style={{ textDecoration: 'none' }}>ahilanahilan925@gmail.com</a>
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--text-secondary)' }}>
                <Phone size={18} className="text-primary" />
                <a href="tel:+94774928631" className="footer-link" style={{ textDecoration: 'none' }}>+94 77 4928631</a>
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--text-secondary)' }}>
                <MapPin size={18} className="text-primary" />
                <span>Jaffna, Sri Lanka</span>
              </li>
            </ul>
          </div>

          {/* Section 4: Social Media */}
          <div>
            <h4 className="font-bold text-white" style={{ fontSize: '1.25rem', marginBottom: '20px' }}>Follow Us</h4>
            <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '12px', margin: 0 }}>
              <li><a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="footer-link">Facebook</a></li>
              <li><a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="footer-link">Instagram</a></li>
              <li><a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="footer-link">Twitter</a></li>
            </ul>
          </div>
        </div>
      </div>

      {/* Section 5: Extra Section */}
      <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.05)', padding: '1.5rem 0', background: 'rgba(0,0,0,0.15)' }}>
        <div className="container" style={{ padding: '0 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <p className="text-secondary" style={{ margin: 0, fontSize: '0.9rem' }}>
            &copy; 2026 TicketPro. All rights reserved.
          </p>
          <p className="text-secondary" style={{ margin: 0, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ color: 'var(--primary-accent)' }}>🔒</span> Secure payments | Trusted platform
          </p>
        </div>
      </div>
      
      <style>{`
        .premium-footer {
          position: relative;
          z-index: 10;
          margin-top: auto;
          background: linear-gradient(180deg, rgba(12, 18, 35, 1) 0%, rgba(5, 8, 15, 1) 100%);
          border-top: 1px solid rgba(255, 255, 255, 0.05);
          overflow: hidden;
        }
        
        .premium-footer::before {
          content: '';
          position: absolute;
          top: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 800px;
          height: 150px;
          background: radial-gradient(ellipse at top, rgba(255, 107, 26, 0.15), transparent 70%);
          pointer-events: none;
          z-index: 0;
        }
        
        .premium-footer .container {
          position: relative;
          z-index: 1;
        }

        .footer-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 40px;
          margin-bottom: 2rem;
        }
        @media (max-width: 800px) {
          .footer-grid {
            grid-template-columns: 1fr;
            gap: 40px;
          }
        }
        .footer-link {
          color: var(--text-secondary);
          text-decoration: none;
          transition: color 0.3s ease;
        }
        .footer-link:hover {
          color: var(--primary-accent);
        }
        .social-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.05);
          color: var(--text-color);
          transition: all 0.3s ease;
          text-decoration: none;
        }
        .social-icon:hover {
          background: var(--primary-accent);
          color: white;
          transform: translateY(-3px);
        }
      `}</style>
    </footer>
  );
};

export default Footer;
