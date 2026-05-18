import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { CreditCard, ChevronLeft, Lock } from 'lucide-react';
import './CardPayment.css';

const CardPayment = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { event, selectedSeats, totalAmount, selectedDate, selectedTime } = location.state || {};
  
  const parsedTotal = parseFloat(totalAmount) || 0;
  const discount = parsedTotal * 0.10;
  const finalAmount = parsedTotal - discount;
  
  const [step, setStep] = useState('summary'); // 'summary' or 'details'
  const [isProcessing, setIsProcessing] = useState(false);
  const [expiryDate, setExpiryDate] = useState('');

  const handleExpiryChange = (e) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.length > 4) val = val.slice(0, 4);
    if (val.length >= 2) {
      let month = parseInt(val.slice(0, 2), 10);
      if (month > 12) val = '12' + val.slice(2);
      if (month === 0) val = '01' + val.slice(2);
    }
    if (val.length >= 3) {
      val = val.slice(0, 2) + '/' + val.slice(2);
    }
    setExpiryDate(val);
  };


  const handlePayment = async (e) => {
    e.preventDefault();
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
      totalAmount: finalAmount,
      paymentMethod: 'Credit/Debit Card',
      paymentStatus: 'PAID',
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
        }, 2000);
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
    <div className="page-wrapper container card-payment-page" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ width: '100%', maxWidth: '600px', alignSelf: 'center' }}>
        <button 
          className="back-link" 
          onClick={() => {
            if (step === 'details') setStep('summary');
            else navigate(-1);
          }} 
          style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem' }}
        >
          <ChevronLeft size={20} /> {step === 'details' ? 'Back to Summary' : 'Back to Methods'}
        </button>

        <AnimatePresence mode="wait">
          {step === 'summary' ? (
            <motion.div 
              key="summary"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.3 }}
            >
              <div className="glass-panel order-summary-compact">
                <h2 style={{ textAlign: 'center', marginBottom: '2rem', fontSize: '1.8rem' }}>Payment Summary</h2>
                <div className="summary-list">
                  <div className="summary-row">
                    <span>Event</span>
                    <span className="val">{event.title}</span>
                  </div>
                  <div className="summary-row">
                    <span>Session</span>
                    <span className="val">{selectedDate} | {selectedTime}</span>
                  </div>
                  <div className="summary-row">
                    <span>Seats</span>
                    <span className="val">{selectedSeats.map(s => s.id).join(', ')}</span>
                  </div>
                  <div className="summary-divider"></div>
                  <div className="summary-row">
                    <span>Subtotal</span>
                    <span className="val">LKR {parsedTotal.toLocaleString()}</span>
                  </div>
                  <div className="summary-row" style={{ color: 'var(--success-color)' }}>
                    <span>Card Discount (10%)</span>
                    <span className="val">- LKR {discount.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                  </div>
                  <div className="summary-divider"></div>
                  <div className="summary-total" style={{ fontSize: '1.4rem' }}>
                    <span>Amount to Pay</span>
                    <span className="total-val text-primary">LKR {finalAmount.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                  </div>
                </div>
                
                <button 
                  className="btn-primary pay-button" 
                  style={{ marginTop: '2.5rem', width: '100%', fontSize: '1.2rem', padding: '1rem' }}
                  onClick={() => setStep('details')}
                >
                  Pay LKR {finalAmount.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="details"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 30 }}
              transition={{ duration: 0.3 }}
            >
              <div className="glass-panel payment-card-form">
                <div className="form-header" style={{ justifyContent: 'center', marginBottom: '2rem' }}>
                  <CreditCard size={28} className="text-primary" />
                  <h2 style={{ fontSize: '1.8rem', margin: 0 }}>Card Details</h2>
                </div>
                
                <form onSubmit={handlePayment}>
                  <div className="form-group">
                    <label className="form-label">Card Holder Name</label>
                    <input type="text" className="form-control" required placeholder="Name as on card" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Card Number</label>
                    <input type="text" className="form-control" required placeholder="0000 0000 0000 0000" />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Expiry Date</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        required 
                        placeholder="MM/YY" 
                        value={expiryDate}
                        onChange={handleExpiryChange}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">CVV</label>
                      <input type="password" maxlength="3" className="form-control" required placeholder="***" />
                    </div>
                  </div>
                  
                  <div className="security-note" style={{ justifyContent: 'center', margin: '1.5rem 0' }}>
                    <Lock size={14} />
                    <span>Your payment is encrypted and secure</span>
                  </div>

                  <button type="submit" className="btn-primary pay-button" disabled={isProcessing} style={{ width: '100%', fontSize: '1.1rem', padding: '0.8rem' }}>
                    {isProcessing ? 'Processing...' : 'Confirm Payment'}
                  </button>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default CardPayment;
