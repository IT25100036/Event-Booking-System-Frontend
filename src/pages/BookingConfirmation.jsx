import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, Clock, Calendar, MapPin, Ticket as TicketIcon } from 'lucide-react';
import './BookingConfirmation.css';

const BookingConfirmation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const { event, selectedSeats, totalAmount, selectedDate: stateSelectedDate, selectedTime: stateSelectedTime } = location.state || {};
  const selectedDate = stateSelectedDate || event?.dates?.[0];
  const selectedTime = stateSelectedTime || event?.times?.[0];

  const [termsAccepted, setTermsAccepted] = useState(false);
  const [bookingNotes, setBookingNotes] = useState('');
  
  // Format current date/time
  const now = new Date();
  const currentDate = now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const currentTime = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  const bookingRef = `REF-${Math.floor(100000 + Math.random() * 900000)}`;

  if (!event || !selectedSeats) {
    return (
      <div className="page-wrapper container" style={{ padding: '5rem 0', textAlign: 'center' }}>
        <h2>Invalid Booking Session</h2>
        <button className="btn-primary" style={{ marginTop: '1rem' }} onClick={() => navigate('/events')}>Return to Events</button>
      </div>
    );
  }

  const handleConfirm = () => {
    if (!termsAccepted) return;
    navigate('/payment', { 
      state: { 
        event, 
        selectedSeats, 
        totalAmount, 
        selectedDate, 
        selectedTime,
        bookingNotes,
        bookingRef
      }
    });
  };

  return (
    <div className="page-wrapper container" style={{ paddingBottom: '3rem' }}>
      <motion.div 
        className="confirmation-wrapper"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="confirmation-header">
          <h2 className="confirmation-title">Confirm Your Booking</h2>
          <div className="status-badge status-pending">
            <Clock size={16} /> Pending Confirmation
          </div>
        </div>

        <div className="confirmation-grid">
          {/* Left Column */}
          <div className="confirmation-column">
            
            {/* Event Details Card */}
            <div className="glass-card">
              <img src={event.image} alt={event.title} className="event-banner" />
              <div className="event-info">
                <h3 className="event-name">{event.title}</h3>
                <div className="info-row">
                  <MapPin size={18} className="text-primary" />
                  <span>{event.location}</span>
                </div>
                <div className="info-row">
                  <Calendar size={18} className="text-primary" />
                  <span>{selectedDate} at {selectedTime}</span>
                </div>
              </div>
            </div>

            {/* Ticket Information Card */}
            <div className="glass-card">
              <h4 className="section-title flex items-center gap-2">
                <TicketIcon size={20} className="text-primary" /> 
                Ticket Information
              </h4>
              <div className="ticket-list">
                {selectedSeats.map(seat => (
                  <div key={seat.id} className="ticket-item">
                    <span>
                      Seat {seat.id}
                      {seat.isVip && <span className="vip-badge text-primary text-xs ml-2">(VIP)</span>}
                    </span>
                    <span>LKR {event.price * seat.priceMultiplier}</span>
                  </div>
                ))}
              </div>
              <div className="summary-row mt-4 pt-4 border-t border-gray-800 flex justify-between items-center">
                <span className="text-secondary">Quantity</span>
                <span className="font-semibold">{selectedSeats.length} Tickets</span>
              </div>
              <div className="summary-row mt-2 flex justify-between items-center">
                <span className="text-lg">Total Amount</span>
                <span className="text-2xl font-bold text-primary">LKR {totalAmount}</span>
              </div>
            </div>

          </div>

          {/* Right Column */}
          <div className="confirmation-column">
            
            {/* Booking Meta Card */}
            <div className="glass-card">
              <h4 className="section-title">Booking Details</h4>
              <div className="meta-row">
                <span className="text-secondary">Reference No:</span>
                <span className="font-mono text-primary">{bookingRef}</span>
              </div>
              <div className="meta-row">
                <span className="text-secondary">Date:</span>
                <span>{currentDate}</span>
              </div>
              <div className="meta-row">
                <span className="text-secondary">Time:</span>
                <span>{currentTime}</span>
              </div>
            </div>

            {/* Additional Notes Card */}
            <div className="glass-card">
              <h4 className="section-title">Additional Notes (Optional)</h4>
              <textarea 
                className="form-control resize-none h-24 w-full p-3 glass-input"
                placeholder="Special requests or notes for the organizer..."
                value={bookingNotes}
                onChange={(e) => setBookingNotes(e.target.value)}
              ></textarea>
            </div>

            {/* Terms & Conditions Section */}
            <div className="terms-section">
              <label className="checkbox-container">
                <input 
                  type="checkbox" 
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                />
                <span className="checkmark"></span>
                <span className="terms-text">
                  I agree to the <a href="#" className="text-primary hover:underline">Terms & Conditions</a> and confirm the details above.
                </span>
              </label>
            </div>

            {/* Action Buttons Section */}
            <div className="action-buttons-section">
              <button 
                className={`btn-confirm w-full flex justify-center items-center gap-2 ${!termsAccepted ? 'opacity-50 cursor-not-allowed' : ''}`}
                onClick={handleConfirm}
                disabled={!termsAccepted}
              >
                <CheckCircle size={20} />
                Confirm Booking
              </button>
              
              <div className="secondary-buttons">
                <button 
                  className="btn-outline-secondary"
                  onClick={() => navigate('/booking', { state: location.state })}
                >
                  Change Booking
                </button>
                <button 
                  className="btn-danger-secondary"
                  onClick={() => navigate('/events')}
                >
                  Cancel Booking
                </button>
              </div>
            </div>

          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default BookingConfirmation;
