import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { Banknote, ChevronLeft, Building, AlertCircle } from 'lucide-react';
import './CashPayment.css';

const CashPayment = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { event, selectedSeats, totalAmount, selectedDate, selectedTime } = location.state || {};
  
  const [isProcessing, setIsProcessing] = useState(false);

  const handleConfirm = async () => {
    setIsProcessing(true);
    
    const userId = user?.email || user?.userID || user?.id;
    console.log("[FRONTEND DEBUG] Logged User Identifier (preferred email):", userId);

    const bookingData = {
      bookingID: `BK-${Date.now()}`,
      userID: userId || 'U001',
      eventID: event?.eventID,
      eventName: event?.title,
      sessionDate: selectedDate,
      sessionTime: selectedTime,
      seatNumbers: selectedSeats?.map(s => s.id).join(','),
      numberOfSeats: selectedSeats?.length,
      totalAmount: totalAmount,
      paymentMethod: 'Cash at Venue',
      paymentStatus: 'CASH_PENDING',
      bookingStatus: 'CONFIRMED',
      bookingDateTime: new Date().toISOString()
    };


    console.log("Sending Booking Payload:", bookingData);

    try {
      const response = await fetch('http://localhost:8080/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingData)
      });
      
      if (response.ok) {
        // Requirement 4: Call backend to update seats
        await fetch('http://localhost:8080/api/seats/book', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            eventID: event?.eventID,
            sessionDate: selectedDate,
            sessionTime: selectedTime,
            seatNumbers: selectedSeats?.map(s => s.id)
          })
        });

        const result = await response.json();

        console.log("API Response:", result);
        
        // Requirement 8: Redirect only after success
        setTimeout(() => {
          setIsProcessing(false);
          navigate('/history');
        }, 1500);
      } else {
        throw new Error('Failed to save booking');
      }
    } catch (error) {
      console.error('Booking Error:', error);
      setIsProcessing(false);
      alert("Booking failed. Please try again.");
    }
  };




  if (!event || !selectedSeats) {
    return <div className="page-wrapper container"><p>Invalid payment session.</p></div>;
  }

  return (
    <div className="page-wrapper container cash-payment-page">
      <button className="back-link" onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem' }}>
        <ChevronLeft size={20} /> Back to Methods
      </button>

      <div className="cash-container">
        <motion.div 
          className="glass-panel cash-card"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="cash-header">
            <div className="icon-circle">
              <Building size={32} />
            </div>
            <h2>Cash at Venue</h2>
            <p>Pay comfortably when you arrive at the event</p>
          </div>

          <div className="booking-info-box">
            <div className="info-row">
              <span className="label">Event</span>
              <span className="value">{event.title}</span>
            </div>
            <div className="info-row">
              <span className="label">Session</span>
              <span className="value">{selectedDate} | {selectedTime}</span>
            </div>
            <div className="info-row">
              <span className="label">Seats</span>
              <span className="value">{selectedSeats.map(s => s.id).join(', ')}</span>
            </div>
            <div className="info-row amount-row">
              <span className="label">Amount Payable</span>
              <span className="value text-primary">LKR {totalAmount}</span>
            </div>
          </div>

          <div className="instructions-panel">
            <AlertCircle size={20} className="text-primary" />
            <div className="instruction-text">
              <h4>Important Instruction</h4>
              <p>Please pay at the venue counter before entering the event. Show your booking confirmation ID to the staff.</p>
            </div>
          </div>

          <button className="btn-primary confirm-button" onClick={handleConfirm} disabled={isProcessing}>
            {isProcessing ? 'Processing...' : 'Confirm Cash Booking'}
          </button>
        </motion.div>
      </div>
    </div>
  );
};

export default CashPayment;
