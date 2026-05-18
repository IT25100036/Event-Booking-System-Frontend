import { useLocation, useNavigate } from 'react-router-dom';
import { Calendar, Clock, MapPin, Tag, ArrowRight, RefreshCw, XCircle, Users, Trash2 } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import './SelectedSeats.css';
import { useState } from 'react';

const SelectedSeats = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Initial state from location.state
  const [bookingData, setBookingData] = useState(location.state || null);

  const handleClear = () => {
    setBookingData(null);
  };

  const handleDeleteSeat = (seatId) => {
    const updatedSeats = bookingData.selectedSeats.filter(s => s.id !== seatId);
    if (updatedSeats.length === 0) {
      setBookingData(null);
    } else {
      const newTotal = updatedSeats.reduce((sum, seat) => sum + (bookingData.event.price * seat.priceMultiplier), 0);
      setBookingData({
        ...bookingData,
        selectedSeats: updatedSeats,
        totalAmount: newTotal
      });
    }
  };

  const handleChange = () => {
    if (bookingData?.event?.eventID) {
      navigate('/seats', { state: bookingData });
    } else {
      navigate('/events');
    }
  };

  const handleContinue = () => {
    if (bookingData) {
      navigate('/booking', { state: bookingData });
    }
  };

  if (!bookingData || !bookingData.selectedSeats || bookingData.selectedSeats.length === 0) {
    return (
      <div className="page-wrapper container session-empty">
        <motion.div 
          className="glass-panel empty-card"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <XCircle size={64} className="text-secondary" style={{ marginBottom: '1.5rem' }} />
          <h2 style={{ marginBottom: '1rem' }}>No seats selected</h2>
          <p className="text-secondary" style={{ marginBottom: '2rem' }}>Please go back and select your preferred seats.</p>
          <button className="btn-primary" onClick={() => navigate('/events')}>
            Back to Seat Selection
          </button>
        </motion.div>
      </div>
    );
  }

  const { event, selectedDate, selectedTime, selectedSeats, totalAmount } = bookingData;

  return (
    <div className="page-wrapper selected-seats-page container">
      <motion.div 
        className="selection-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="page-title gradient-text">Selected Seats</h1>
        <p className="event-subtitle">Review your ticket selection</p>
      </motion.div>

      <motion.div 
        className="summary-container"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="summary-card glass-panel">
          <div className="summary-content-box">
            <div className="summary-header">
              <Tag size={20} className="text-primary" />
              <h2>{event.title}</h2>
            </div>
            
            <div className="seats-details-grid">
              <div className="detail-item">
                <Calendar size={18} />
                <span>{selectedDate}</span>
              </div>
              <div className="detail-item">
                <Clock size={18} />
                <span>{selectedTime}</span>
              </div>
              <div className="detail-item">
                <MapPin size={18} />
                <span>{event.location}</span>
              </div>
            </div>

            <div className="selected-seats-list-section">
              <h3 className="section-subtitle">Your Selected Seats</h3>
              <div className="seats-list-grid">
                <AnimatePresence>
                  {selectedSeats.map((seat) => (
                    <motion.div 
                      key={seat.id}
                      className="seat-info-row glass-panel"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      layout
                    >
                      <div className="seat-number">
                        <span className="label">Seat</span>
                        <span className="value">{seat.id}</span>
                      </div>
                      <div className="seat-price">
                        <span className="label">Price</span>
                        <span className="value">LKR {event.price * seat.priceMultiplier}</span>
                      </div>
                      <button className="delete-btn-small" onClick={() => handleDeleteSeat(seat.id)} title="Remove Seat">
                        <Trash2 size={18} />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>

            <div className="seats-selection-summary">
              <div className="summary-info-block">
                <div className="info-label">Tickets</div>
                <div className="info-value">{selectedSeats.length}</div>
              </div>
              <div className="summary-info-block amount-block">
                <div className="info-label">Total Amount</div>
                <div className="info-value text-primary">LKR {totalAmount}</div>
              </div>
            </div>
          </div>

          <div className="summary-actions">
            <button className="btn-outline-orange flex-1" onClick={handleChange}>
              <RefreshCw size={18} /> Change Seats
            </button>
            <button className="btn-outline-red flex-1" onClick={handleClear}>
              <XCircle size={18} /> Clear Selection
            </button>
            <button 
              className={`btn-primary flex-2 continue-btn ${!bookingData ? 'disabled' : ''}`} 
              onClick={handleContinue}
              disabled={!bookingData}
            >
              Continue to Booking <ArrowRight size={20} />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default SelectedSeats;
