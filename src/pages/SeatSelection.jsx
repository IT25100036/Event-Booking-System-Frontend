import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useEvents } from '../context/EventContext';
import SeatGrid from '../components/SeatGrid';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import './SeatSelection.css';

// Mock data for already booked seats per event - Now empty as requested
const bookedSeatsData = {
  1: [],
  2: [],
  3: [],
  4: [],
  5: [],
  6: [],
  7: [],
  8: [],
  9: [],
  10: [],
  11: [],
  12: [],
  13: [],
  14: [],
  15: [],
  16: []
};

// Helper to generate seats dynamically without a separate data file
const generateSeats = (totalRows, seatsPerRow, eventId) => {
  const seats = [];
  const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
  const bookedForEvent = bookedSeatsData[eventId] || [];
  
  for (let r = 0; r < Math.min(totalRows, rows.length); r++) {
    for (let s = 1; s <= seatsPerRow; s++) {
      const seatId = `${rows[r]}${s}`;
      const isVip = r < 2; // First 2 rows are VIP
      const isBooked = bookedForEvent.includes(seatId);
      
      seats.push({
        id: seatId,
        row: rows[r],
        number: s,
        isVip,
        isAvailable: !isBooked,
        priceMultiplier: isVip ? 1.5 : 1
      });
    }
  }
  return seats;
};

// Simple session-level cache for seat consistency
const eventSeatsCache = {};

const SeatSelection = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { events, loading: eventsLoading } = useEvents();
  const eventId = location.state?.eventId || location.state?.event?.eventID;
  const stateSelectedDate = location.state?.selectedDate;
  const stateSelectedTime = location.state?.selectedTime;
  
  const [event, setEvent] = useState(null);
  const [seats, setSeats] = useState([]);
  const [selectedSeatIds, setSelectedSeatIds] = useState(
    location.state?.selectedSeats?.map(s => s.id) || []
  );

  const selectedDate = stateSelectedDate || event?.dates?.[0];
  const selectedTime = stateSelectedTime || event?.times?.[0];

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadEventAndSeats = async () => {
      if (!eventId) {
        navigate('/events');
        return;
      }

      const foundEvent = events.find(e => e.eventID === eventId);
      if (!foundEvent) {
        navigate('/events');
        return;
      }
      setEvent(foundEvent);

      const date = stateSelectedDate || foundEvent.dates[0];
      const time = stateSelectedTime || foundEvent.times[0];

      try {
        setLoading(true);
        console.log(`Fetching seats for event ${eventId} on ${date} at ${time}`);
        const response = await fetch(
          `http://localhost:8080/api/seats/event/${eventId}?sessionDate=${date}&sessionTime=${encodeURIComponent(time)}`
        );
        
        if (!response.ok) throw new Error('Failed to fetch seats');
        
        const data = await response.json();
        console.log("Backend Seat Data:", data);
        
        if (data && data.length > 0) {
          const mappedSeats = data.map(s => ({
            id: s.seatNumber,
            row: s.seatNumber.charAt(0),
            number: parseInt(s.seatNumber.substring(1)),
            isVip: s.seatType === 'VIP',
            isAvailable: s.available,
            priceMultiplier: s.seatType === 'VIP' ? 1.5 : 1
          }));
          
          // Sort seats by row and number
          mappedSeats.sort((a, b) => {
            if (a.row !== b.row) return a.row.localeCompare(b.row);
            return a.number - b.number;
          });
          
          setSeats(mappedSeats);
        } else {

          // Fallback if no seats are found for this session yet
          setSeats(generateSeats(6, 12, eventId)); 
        }
        setError(null);
      } catch (err) {
        console.error('Seat fetch error:', err);
        setError('Failed to load seats. Using offline mode.');
        // Fallback to local generation if API fails
        setSeats(generateSeats(6, 12, eventId));
      } finally {
        setLoading(false);
      }
    };

    if (!eventsLoading && events.length > 0) {
      loadEventAndSeats();
    }
  }, [eventId, stateSelectedDate, stateSelectedTime, navigate, events, eventsLoading]);


  const toggleSeat = (seatId) => {
    setSelectedSeatIds(prev => 
      prev.includes(seatId) ? prev.filter(id => id !== seatId) : [...prev, seatId]
    );
  };

  const selectedSeatsObj = seats.filter(s => selectedSeatIds.includes(s.id));
  const totalAmount = selectedSeatsObj.reduce((sum, seat) => sum + (event?.price * seat.priceMultiplier), 0);

  const handleContinue = () => {
    if (!user) {
      // Redirect to login if not authenticated, pass the state
      navigate('/login', { state: { returnTo: '/seats', eventId }});
      return;
    }
    navigate('/selected-seats', { 
      state: { 
        event, 
        selectedSeats: selectedSeatsObj,
        totalAmount,
        selectedDate,
        selectedTime
      } 
    });
  };

  if (!event) return null;
  if (eventsLoading || loading) return <div className="page-wrapper container" style={{ paddingTop: '110px' }}><p>Loading seat availability...</p></div>;
  if (error && seats.length === 0) return <div className="page-wrapper container" style={{ paddingTop: '110px' }}><p>{error}</p></div>;


  return (
    <div className="page-wrapper container" style={{ padding: '3rem 1.5rem' }}>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 className="text-primary" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Select Your Seats</h1>
          <p className="text-secondary" style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>{event.title}</p>
          <p className="text-primary" style={{ fontSize: '1rem', fontWeight: '600' }}>
            {stateSelectedDate || event.dates[0]} | {stateSelectedTime || event.times[0]}
          </p>
        </div>

        <SeatGrid 
          seats={seats} 
          selectedSeats={selectedSeatIds} 
          onToggleSeat={toggleSeat} 
        />

        {selectedSeatIds.length > 0 && (
          <motion.div 
            className="glass-panel" 
            style={{ 
              position: 'fixed', 
              bottom: '2rem', 
              left: '50%', 
              transform: 'translateX(-50%)',
              width: 'calc(100% - 3rem)',
              maxWidth: '800px',
              padding: '1.5rem 2rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              zIndex: 100,
              boxShadow: '0 -10px 40px rgba(0,0,0,0.5)'
            }}
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div>
              <p className="text-secondary" style={{ marginBottom: '0.25rem' }}>Selected: {selectedSeatIds.join(', ')} ({selectedSeatIds.length} tickets)</p>
              <h3 style={{ fontSize: '1.5rem' }}>Total: <span className="text-primary">LKR {totalAmount}</span></h3>
            </div>
            <button className="btn-primary" onClick={handleContinue}>
              Continue to Booking
            </button>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

export default SeatSelection;
