import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CreditCard, Banknote, Building } from 'lucide-react';
import './Payment.css';

const Payment = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { event, selectedSeats, totalAmount, selectedDate: stateSelectedDate, selectedTime: stateSelectedTime } = location.state || {};
  const selectedDate = stateSelectedDate || event?.dates?.[0];
  const selectedTime = stateSelectedTime || event?.times?.[0];
  
  const [paymentMethod, setPaymentMethod] = useState('online');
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

    if (val.length === 4) {
      const currentYear = new Date().getFullYear() % 100;
      let year = parseInt(val.slice(2, 4), 10);
      if (year < currentYear) {
        val = val.slice(0, 2) + currentYear.toString();
      }
    }

    if (val.length >= 3) {
      val = val.slice(0, 2) + '/' + val.slice(2);
    }

    setExpiryDate(val);
  };

  if (!event || !selectedSeats) {
    return <div className="page-wrapper container"><p>Invalid payment session.</p></div>;
  }

  const handlePayment = (e) => {
    e.preventDefault();
    setIsProcessing(true);
    // Simulate payment processing
    setTimeout(() => {
      setIsProcessing(false);
      navigate('/history'); // Redirect to history after success
    }, 2000);
  };

  return (
    <div className="page-wrapper container payment-method-page">
      <motion.div 
        className="selection-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="page-title gradient-text">Select Payment Method</h1>
        <p className="event-subtitle">Choose how you'd like to pay for your tickets</p>
      </motion.div>

      <div className="payment-methods-grid">
        <motion.div 
          className="payment-method-card glass-panel"
          whileHover={{ y: -10, scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate('/payment/card', { state: location.state })}
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="method-icon-wrapper">
            <CreditCard size={48} />
          </div>
          <h3>Card Payment</h3>
          <p>Pay securely using your Credit or Debit card</p>
          <div className="method-badge">Instant</div>
        </motion.div>

        <motion.div 
          className="payment-method-card glass-panel"
          whileHover={{ y: -10, scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate('/payment/cash', { state: location.state })}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="method-icon-wrapper">
            <Banknote size={48} />
          </div>
          <h3>Cash at Venue</h3>
          <p>Pay at the event counter before you enter</p>
          <div className="method-badge secondary">Pay Later</div>
        </motion.div>
      </div>

      <div className="text-center" style={{ marginTop: '3rem' }}>
        <button className="btn-outline" onClick={() => navigate(-1)}>Back to Summary</button>
      </div>
    </div>
  );
};

export default Payment;
