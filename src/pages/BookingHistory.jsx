import { useState, useEffect } from 'react';
import { bookings as fallbackBookings } from '../data/bookings';
import { useEvents } from '../context/EventContext';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Ticket, XCircle } from 'lucide-react';
import './BookingHistory.css';

const BookingHistory = () => {
  const { user } = useAuth();
  const { events, loading: eventsLoading } = useEvents();
  const [localBookings, setLocalBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (eventsLoading) return;
    const fetchBookings = async () => {
      const userId = user?.email || user?.userID || user?.id;
      if (!userId) return;
      
      console.log("[FRONTEND DEBUG] Fetching history for identifier (preferred email):", userId);

      try {
        const response = await fetch(`http://localhost:8080/api/bookings/user/${userId}`);
        if (!response.ok) throw new Error('API failed');
        const data = await response.json();
        console.log("History API Response Data:", data);
        setLocalBookings(data);
      } catch (error) {
        console.error('History fetch error:', error);
        // Fallback to sample data
        const userSampleBookings = fallbackBookings.filter(b => b.userId === (userId || 2));
        setLocalBookings(userSampleBookings.map(b => ({
          bookingID: b.id,
          eventName: events.find(e => e.eventID === b.eventId)?.title || 'Sample Event',
          seatNumbers: b.seats.join(', '),
          totalAmount: b.amount,
          bookingStatus: b.status,
          bookingDateTime: b.bookingDate,
          userID: b.userId
        })));
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [user, events, eventsLoading]);


  const handleCancel = async (bookingId) => {
    try {
      const response = await fetch(`http://localhost:8080/api/bookings/${bookingId}/cancel`, {
        method: 'PUT'
      });
      
      if (!response.ok) throw new Error('Failed to cancel booking');
      
      setLocalBookings(prev => prev.map(b => 
        b.bookingID === bookingId ? { ...b, bookingStatus: 'CANCELLED' } : b
      ));
    } catch (error) {
      console.error('Cancel booking error:', error);
      // Fallback to update UI even if backend is unreachable
      setLocalBookings(prev => prev.map(b => 
        b.bookingID === bookingId ? { ...b, bookingStatus: 'CANCELLED' } : b
      ));
    }
  };

  if (!user) return <div className="page-wrapper container" style={{ paddingTop: '110px' }}><p>Please login to view history.</p></div>;
  if (loading || eventsLoading) return <div className="page-wrapper container" style={{ paddingTop: '110px' }}><p>Loading your history...</p></div>;


  return (
    <div className="page-wrapper container" style={{ padding: '110px 1.5rem 3rem' }}>
      <h1 className="text-primary font-bold" style={{ fontSize: '2.5rem', marginBottom: '2rem' }}>My Bookings</h1>
      
      {localBookings.length === 0 ? (
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
          <p className="text-secondary">You have no booking history.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {localBookings.map((booking, index) => {
            return (
              <motion.div 
                key={booking.bookingID}
                className="glass-panel" 
                style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
                  <div style={{ width: '60px', height: '60px', background: 'rgba(249, 115, 22, 0.1)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary-accent)' }}>
                    <Ticket size={32} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.2rem', marginBottom: '0.25rem' }}>{booking.eventName}</h3>
                    <p className="text-secondary" style={{ fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                      Booking ID: {booking.bookingID} | Date: {new Date(booking.bookingDateTime).toLocaleDateString()}
                    </p>
                    <p style={{ fontSize: '0.9rem' }}>Seats: {booking.seatNumbers}</p>
                  </div>
                </div>
                
                <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <h3 className="text-primary" style={{ fontSize: '1.5rem' }}>LKR {booking.totalAmount}</h3>
                  <span style={{ 
                    display: 'inline-block', 
                    padding: '0.25rem 0.75rem', 
                    borderRadius: '9999px', 
                    fontSize: '0.8rem', 
                    fontWeight: 'bold',
                    background: booking.bookingStatus === 'CONFIRMED' || booking.bookingStatus === 'Confirmed' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                    color: booking.bookingStatus === 'CONFIRMED' || booking.bookingStatus === 'Confirmed' ? 'var(--success-color)' : 'var(--danger-color)'
                  }}>
                    {booking.bookingStatus}
                  </span>
                  {(booking.bookingStatus === 'CONFIRMED' || booking.bookingStatus === 'Confirmed') && (
                    <button 
                      onClick={() => handleCancel(booking.bookingID)}
                      style={{ background: 'transparent', border: 'none', color: 'var(--danger-color)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem', marginTop: '0.5rem', justifyContent: 'flex-end' }}
                    >
                      <XCircle size={16} /> Cancel
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}

        </div>
      )}
    </div>
  );
};

export default BookingHistory;
