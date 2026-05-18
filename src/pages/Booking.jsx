import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import './Booking.css';

const Booking = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const { event, selectedSeats, totalAmount, selectedDate: stateSelectedDate, selectedTime: stateSelectedTime } = location.state || {};
  const selectedDate = stateSelectedDate || event?.dates?.[0];
  const selectedTime = stateSelectedTime || event?.times?.[0];

  if (!event || !selectedSeats) {
    return (
      <div className="page-wrapper container" style={{ padding: '5rem 0', textAlign: 'center' }}>
        <h2>Invalid Booking Session</h2>
        <button className="btn-primary" style={{ marginTop: '1rem' }} onClick={() => navigate('/events')}>Return to Events</button>
      </div>
    );
  }

  return (
    <div className="page-wrapper container" style={{ paddingBottom: '3rem' }}>
      <motion.div 
        className="glass-panel" 
        style={{ maxWidth: '800px', margin: '0 auto', padding: '3rem' }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h2 className="text-primary font-bold text-center" style={{ fontSize: '2.5rem', marginBottom: '2rem' }}>Booking Summary</h2>
        
        <div style={{ display: 'flex', gap: '2rem', marginBottom: '3rem', paddingBottom: '2rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <img src={event.image} alt={event.title} style={{ width: '150px', height: '150px', objectFit: 'cover', borderRadius: '12px' }} />
          <div>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{event.title}</h3>
            <p className="text-secondary" style={{ marginBottom: '0.5rem' }}>{selectedDate} at {selectedTime}</p>
            <p className="text-secondary">{event.location}</p>
          </div>
        </div>

        <div style={{ marginBottom: '3rem' }}>
          <h4 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Selected Seats ({selectedSeats.length})</h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
            {selectedSeats.map(seat => (
              <div key={seat.id} style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px', flex: '1 1 calc(50% - 1rem)', display: 'flex', justifyContent: 'space-between' }}>
                <span>Seat {seat.id} {seat.isVip && <span className="text-vip" style={{ fontSize: '0.8rem', marginLeft: '0.5rem' }}>(VIP)</span>}</span>
                <span>LKR {event.price * seat.priceMultiplier}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '1.5rem', borderRadius: '12px', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: '1.5rem' }}>Total Amount</h3>
          <h2 className="text-primary" style={{ fontSize: '2rem' }}>LKR {totalAmount}</h2>
        </div>

        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn-outline" style={{ flex: 1 }} onClick={() => navigate(-1)}>Back</button>
          <button className="btn-primary" style={{ flex: 2 }} onClick={() => navigate('/booking-confirmation', { state: { event, selectedSeats, totalAmount, selectedDate, selectedTime }})}>
            Continue
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default Booking;
