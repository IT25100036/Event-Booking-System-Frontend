import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Navigate, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import DashboardStatCard from '../components/DashboardStatCard';
import { Users, Calendar as CalendarIcon, Ticket, DollarSign, Star } from 'lucide-react';
import { useEvents } from '../context/EventContext';
import { motion } from 'framer-motion';
import { users as initialUsers } from '../data/users';
import { bookings as initialBookings } from '../data/bookings';
import { reviews as initialReviews } from '../data/reviews';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const { user } = useAuth();
  const location = useLocation();
  
  const [activeTab, setActiveTab] = useState(location.state?.activeTab || 'overview');
  
  const { events: contextEvents, refreshEvents } = useEvents();
  const [eventsState, setEventsState] = useState([]);
  const [usersState, setUsersState] = useState([]);
  const [bookingsState, setBookingsState] = useState(initialBookings);
  const [reviewsState, setReviewsState] = useState(initialReviews);
  const [reviewToDelete, setReviewToDelete] = useState(null);
  const [showDeleteSuccess, setShowDeleteSuccess] = useState(false);

  // Payment statistics - fetched from backend, calculated with correct rules
  const [paymentStats, setPaymentStats] = useState({
    totalRevenue: 0,
    successCount: 0,
    pendingCount: 0,
    failedCount: 0,
    cancelledCount: 0
  });

  const [paymentsState, setPaymentsState] = useState(
    initialBookings.map(b => ({
      id: 'P-' + b.id,
      bookingId: b.id,
      userId: b.userId,
      amount: b.amount,
      status: b.status === 'Confirmed' ? 'SUCCESS' : (b.status === 'Cancelled' ? 'CANCELLED' : 'PENDING'),
      date: b.bookingDate
    }))
  );

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        // Fetch correct revenue stats (SUCCESS + PAID only)
        const statsRes = await fetch('http://localhost:8080/api/admin/payment-stats');
        if (statsRes.ok) {
          const stats = await statsRes.json();
          setPaymentStats({
            totalRevenue:   stats.totalRevenue   || 0,
            successCount:   stats.successCount   || 0,
            pendingCount:   stats.pendingCount   || 0,
            failedCount:    stats.failedCount    || 0,
            cancelledCount: stats.cancelledCount || 0
          });
        }

        const bookRes = await fetch('http://localhost:8080/api/admin/bookings');
        if (bookRes.ok) {
          const data = await bookRes.json();
          if (data && data.length > 0) setBookingsState(data.map(b => ({
            id: b.bookingID,
            userId: b.bookingID.split('_')[0],
            eventId: 'E-1',
            amount: b.totalAmount,
            status: b.bookingStatus,
            bookingDate: b.bookingDateTime
          })));
        }

        const payRes = await fetch('http://localhost:8080/api/payments');
        if (payRes.ok) {
          const data = await payRes.json();
          if (data && data.length > 0) setPaymentsState(data.map(p => ({
            id: p.paymentId || p.paymentID,
            bookingId: (p.paymentId || p.paymentID || '').replace('PAY-', ''),
            userEmail: p.userEmail,
            eventName: p.eventName,
            amount: p.finalAmount || p.amount,
            status: p.paymentStatus || p.status,
            method: p.paymentMethod,
            date: (p.paymentDate || '') + ' ' + (p.paymentTime || '')
          })));
        }

        const reviewsRes = await fetch('http://localhost:8080/api/reviews');
        if (reviewsRes.ok) {
          const data = await reviewsRes.json();
          setReviewsState(data.map(r => ({
            id: r.reviewID,
            eventId: r.eventID,
            userId: r.userEmail,
            userEmail: r.userEmail,
            userName: r.userName || 'Guest User',
            rating: r.rating,
            comment: r.comment,
            date: r.reviewDate,
            eventName: r.eventName || 'Event',
            reviewType: r.reviewType
          })));
        }

        const usersRes = await fetch('http://localhost:8080/api/users');
        if (usersRes.ok) {
          const data = await usersRes.json();
          setUsersState(data.map(u => ({
            id: u.userID || u.id,
            name: u.name,
            fullName: u.name,
            email: u.email,
            role: u.role
          })));
        }
      } catch (err) {
        console.warn("Backend unavailable, using sample admin data", err);
      }
    };
    if (user?.adminRole || user?.role === 'ADMIN') {
      fetchAdminData();
      if (contextEvents.length > 0) {
        setEventsState(contextEvents);
      }
    }
  }, [user, contextEvents]);

  const [editingEvent, setEditingEvent] = useState(null);
  const [isAddingEvent, setIsAddingEvent] = useState(false);

  if (!user || user.role !== 'ADMIN') {
    return <Navigate to="/login" />;
  }

  // Calculate revenue from local state as a live fallback
  // Rule: only SUCCESS or PAID statuses count as actual revenue
  const localRevenue = paymentsState
    .filter(p => {
      const s = (p.status || '').toUpperCase();
      return s === 'SUCCESS' || s === 'PAID';
    })
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  // Use backend stats if loaded, fall back to local calculation
  const displayRevenue = paymentStats.totalRevenue > 0
    ? paymentStats.totalRevenue
    : localRevenue;

  // --- Handlers ---
  const handleDeleteEvent = async (id) => {
    if (!window.confirm("Are you sure you want to delete this event?")) return;
    try {
      const response = await fetch(`http://localhost:8080/api/events/${id}`, { method: 'DELETE' });
      if (response.ok) {
        setEventsState(eventsState.filter(e => String(e.eventID) !== String(id)));
        refreshEvents();
      }
    } catch (err) {
      console.error("Failed to delete event", err);
      // Fallback
      setEventsState(eventsState.filter(e => String(e.eventID) !== String(id)));
    }
  };

  const handleSaveEvent = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newEvent = {
      eventID: isAddingEvent ? String(Date.now()) : String(editingEvent.eventID),
      title: String(formData.get('title')),
      date: String(formData.get('date1')),
      time: String(formData.get('time1')),
      price: Number(formData.get('price')),
      location: String(formData.get('location')),
      category: String(formData.get('category')),
      availableSeats: Number(formData.get('availableSeats')) || 100,
      totalSeats: Number(formData.get('totalSeats')) || Number(formData.get('availableSeats')) || 100,
      image: String(formData.get('image')) || editingEvent?.image || "https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?q=80&w=1000&auto=format&fit=crop",
      description: String(formData.get('description')) || editingEvent?.description || "A wonderful event."
    };

    try {
      const method = isAddingEvent ? 'POST' : 'PUT';
      const url = isAddingEvent 
        ? 'http://localhost:8080/api/events' 
        : `http://localhost:8080/api/events/${newEvent.eventID}`;

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newEvent)
      });

      if (response.ok) {
        const savedEvent = await response.json();
        // Wrap the single date/time in arrays to match frontend display
        const displayEvent = {
          ...savedEvent,
          dates: [savedEvent.date],
          times: [savedEvent.time]
        };

        if (isAddingEvent) {
          setEventsState([displayEvent, ...eventsState]);
        } else {
          setEventsState(eventsState.map(ev => String(ev.eventID) === String(newEvent.eventID) ? displayEvent : ev));
        }
        refreshEvents();
      }
    } catch (err) {
      console.error("Failed to save event", err);
      // Fallback
      const displayEvent = {
        ...newEvent,
        dates: [newEvent.date],
        times: [newEvent.time]
      };
      if (isAddingEvent) {
        setEventsState([displayEvent, ...eventsState]);
      } else {
        setEventsState(eventsState.map(ev => String(ev.eventID) === String(newEvent.eventID) ? displayEvent : ev));
      }
    } finally {
      setIsAddingEvent(false);
      setEditingEvent(null);
    }
  };

  const handleUpdateBookingStatus = async (id, status) => {
    try {
      const response = await fetch(`http://localhost:8080/api/bookings/${id}/status?status=${status}`, { method: 'PUT' });
      if (response.ok) {
        setBookingsState(bookingsState.map(b => b.id === id ? { ...b, status } : b));
        window.alert('Booking status updated successfully');
      } else {
        window.alert('Failed to update booking status on server.');
        setBookingsState(bookingsState.map(b => b.id === id ? { ...b, status } : b));
      }
    } catch (err) {
      console.error("Failed to update booking status", err);
      // Fallback
      setBookingsState(bookingsState.map(b => b.id === id ? { ...b, status } : b));
    }
  };

  // Update payment status and persist to backend
  // When a cash payment is changed to PAID, revenue recalculates automatically
  const handleUpdatePaymentStatus = async (id, newStatus) => {
    try {
      const res = await fetch(`http://localhost:8080/api/payments/${id}/status?status=${newStatus}`, {
        method: 'PUT'
      });
      if (!res.ok) {
        console.error('Failed to update payment status on backend');
      }
    } catch (err) {
      console.error('Error updating payment status:', err);
    }

    // Update local state immediately for responsive UI
    setPaymentsState(prev => prev.map(p => p.id === id ? { ...p, status: newStatus } : p));

    // Refresh revenue stats from backend after status change
    try {
      const statsRes = await fetch('http://localhost:8080/api/admin/payment-stats');
      if (statsRes.ok) {
        const stats = await statsRes.json();
        setPaymentStats({
          totalRevenue:   stats.totalRevenue   || 0,
          successCount:   stats.successCount   || 0,
          pendingCount:   stats.pendingCount   || 0,
          failedCount:    stats.failedCount    || 0,
          cancelledCount: stats.cancelledCount || 0
        });
      }
    } catch (err) {
      console.error('Error refreshing payment stats:', err);
    }
  };

  const handleDeleteReview = (id) => {
    setReviewToDelete(id);
  };

  const confirmDelete = async () => {
    if (!reviewToDelete) return;
    try {
      const response = await fetch(`http://localhost:8080/api/reviews/${reviewToDelete}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        setReviewsState(reviewsState.filter(r => r.id !== reviewToDelete));
        setReviewToDelete(null);
        setShowDeleteSuccess(true);
      } else {
        console.error("Failed to delete review on backend");
      }
    } catch (err) {
      console.error("Error deleting review:", err);
      // Fallback
      setReviewsState(reviewsState.filter(r => r.id !== reviewToDelete));
      setReviewToDelete(null);
      setShowDeleteSuccess(true);
    }
  };

  const handleDeleteUser = async (id) => {
    const currentAdminId = user.userID || user.id;
    if (String(id) === String(currentAdminId)) {
      alert("Cannot delete your own admin account.");
      return;
    }

    const userToDelete = usersState.find(u => u.id === id);
    if (userToDelete && (userToDelete.email === 'admin@event.com' || userToDelete.role === 'ADMIN')) {
      alert("Cannot delete admin account.");
      return;
    }

    if (!window.confirm("Are you sure you want to delete this user?")) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:8080/api/users/${id}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        setUsersState(usersState.filter(u => u.id !== id));
      } else {
        console.error("Failed to delete user on backend");
      }
    } catch (err) {
      console.error("Error deleting user:", err);
      // Fallback
      setUsersState(usersState.filter(u => u.id !== id));
    }
  };

  const renderOverview = () => (
    <div className="active-tab-content">
      <h1 className="admin-title">Dashboard Overview</h1>
      <div className="grid grid-cols-4 gap-6" style={{ marginBottom: '3rem' }}>
        <DashboardStatCard title="Total Users"    value={usersState.length}                   icon={<Users size={24} />}       color="#3b82f6" />
        <DashboardStatCard title="Total Events"   value={eventsState.length}                  icon={<CalendarIcon size={24} />} color="#f97316" />
        <DashboardStatCard title="Total Bookings" value={bookingsState.length}                icon={<Ticket size={24} />}      color="#22c55e" />
        <DashboardStatCard title="Total Revenue"  value={`LKR ${displayRevenue.toLocaleString()}`} icon={<DollarSign size={24} />}  color="#fbbf24" />
      </div>
    </div>
  );

  const renderEventForm = () => {
    const defaultData = editingEvent || {};
    return (
      <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
        <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>{isAddingEvent ? 'Add New Event' : 'Edit Event'}</h3>
        <form onSubmit={handleSaveEvent} className="admin-form-grid">
          <div className="form-group">
            <label className="form-label">Title</label>
            <input name="title" className="form-control" defaultValue={defaultData.title} required />
          </div>
          <div className="form-group full-width">
            <label className="form-label">Session (Date & Time)</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '0.75rem' }}>
              <input type="date" name="date1" className="form-control" defaultValue={defaultData.dates?.[0]} required />
              <input type="text" name="time1" className="form-control" defaultValue={defaultData.times?.[0]} placeholder="Session Time (e.g. 7:00 PM)" required />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Price (LKR)</label>
            <input type="number" name="price" className="form-control" defaultValue={defaultData.price} required />
          </div>
          <div className="form-group">
            <label className="form-label">Location</label>
            <input name="location" className="form-control" defaultValue={defaultData.location} required />
          </div>
          <div className="form-group">
            <label className="form-label">Category</label>
            <input name="category" className="form-control" defaultValue={defaultData.category || 'Music'} required />
          </div>
          <div className="form-group">
            <label className="form-label">Available Seats</label>
            <input type="number" name="availableSeats" className="form-control" defaultValue={defaultData.availableSeats || 100} required />
          </div>
          <div className="form-group">
            <label className="form-label">Total Seats</label>
            <input type="number" name="totalSeats" className="form-control" defaultValue={defaultData.totalSeats || 100} required />
          </div>
          <div className="form-group full-width">
            <label className="form-label">Image URL</label>
            <input name="image" className="form-control" defaultValue={defaultData.image} required />
          </div>
          <div className="form-group full-width">
            <label className="form-label">Description</label>
            <textarea name="description" className="form-control" defaultValue={defaultData.description} rows="3" required></textarea>
          </div>
          <div className="full-width" style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            <button type="submit" className="btn-primary" style={{ background: 'var(--primary-accent)', borderColor: 'var(--primary-accent)' }}>Save Changes</button>
            <button type="button" className="btn-outline" onClick={() => { setIsAddingEvent(false); setEditingEvent(null); }}>Cancel</button>
          </div>
        </form>
      </div>
    );
  };
  const renderEventsTab = () => (
    <div className="active-tab-content">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 className="admin-title" style={{ marginBottom: 0 }}>Event Management</h1>
        {!isAddingEvent && !editingEvent && (
          <button className="btn-primary" onClick={() => setIsAddingEvent(true)}>Add New Event</button>
        )}
      </div>

      {(isAddingEvent || editingEvent) && renderEventForm()}

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Date</th>
              <th>Price (LKR)</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {eventsState.map((event) => (
              <tr key={event.eventID}>
                <td>{event.eventID}</td>
                <td style={{ fontWeight: 'bold' }}>{event.title}</td>
                <td>{event.dates?.[0]}</td>
                <td>{event.price}</td>
                <td>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button className="btn-primary btn-sm" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8125rem', background: 'var(--primary-accent)', borderColor: 'var(--primary-accent)' }} onClick={() => setEditingEvent(event)}>Edit</button>
                    <button className="btn-danger" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8125rem' }} onClick={() => handleDeleteEvent(event.eventID)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderBookingsTab = () => (
    <div className="active-tab-content">
      <h1 className="admin-title">Booking Management</h1>
      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Booking ID</th>
              <th>User ID</th>
              <th>Event ID</th>
              <th>Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {bookingsState.map((b) => (
              <tr key={b.id}>
                <td>{b.id}</td>
                <td>{b.userId}</td>
                <td>{b.eventId}</td>
                <td>LKR {b.amount}</td>
                <td>
                  <select 
                    value={b.status} 
                    onChange={(e) => handleUpdateBookingStatus(b.id, e.target.value)}
                    className={`form-control status-pill status-${b.status.toLowerCase()}`}
                    style={{ width: 'auto', padding: '0.25rem 2rem 0.25rem 0.75rem', fontSize: '0.75rem' }}
                  >
                    <option value="Confirmed">Confirmed</option>
                    <option value="Pending">Pending</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderPaymentsTab = () => (
    <div className="active-tab-content">
      <h1 className="admin-title">Payment Management</h1>

      {/* Payment statistics summary */}
      <div className="grid grid-cols-4 gap-6" style={{ marginBottom: '2rem' }}>
        <DashboardStatCard title="Revenue Collected" value={`LKR ${displayRevenue.toLocaleString()}`}           icon={<DollarSign size={24} />} color="#fbbf24" />
        <DashboardStatCard title="Successful"         value={paymentStats.successCount}                          icon={<DollarSign size={24} />} color="#22c55e" />
        <DashboardStatCard title="Pending (Cash)"     value={paymentStats.pendingCount}                          icon={<DollarSign size={24} />} color="#f97316" />
        <DashboardStatCard title="Failed / Cancelled" value={paymentStats.failedCount + paymentStats.cancelledCount} icon={<DollarSign size={24} />} color="#ef4444" />
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Payment ID</th>
              <th>Event</th>
              <th>User</th>
              <th>Amount</th>
              <th>Method</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {paymentsState.map((p) => (
              <tr key={p.id}>
                <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{p.id}</td>
                <td>{p.eventName || '—'}</td>
                <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{p.userEmail || p.userId || '—'}</td>
                <td>LKR {(p.amount || 0).toLocaleString()}</td>
                <td>
                  <span style={{
                    padding: '0.15rem 0.5rem',
                    borderRadius: '4px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    background: (p.method || '').toUpperCase() === 'CARD' ? 'rgba(249,115,22,0.15)' : 'rgba(34,197,94,0.15)',
                    color:      (p.method || '').toUpperCase() === 'CARD' ? '#f97316'                : '#22c55e'
                  }}>
                    {p.method || '—'}
                  </span>
                </td>
                <td>
                  <select
                    value={p.status || 'PENDING'}
                    onChange={(e) => handleUpdatePaymentStatus(p.id, e.target.value)}
                    className={`form-control status-pill status-${(p.status || '').toLowerCase()}`}
                    style={{ width: 'auto', padding: '0.25rem 2rem 0.25rem 0.75rem', fontSize: '0.75rem' }}
                  >
                    <option value="SUCCESS">SUCCESS</option>
                    <option value="PAID">PAID</option>
                    <option value="PENDING">PENDING</option>
                    <option value="FAILED">FAILED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                </td>
                <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{p.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderReviewsTab = () => (
    <div className="active-tab-content">
      <h1 className="admin-title">Review Management</h1>
      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Review ID</th>
              <th>User</th>
              <th>Event</th>
              <th>Rating</th>
              <th>Comment</th>
              <th>Type</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {reviewsState.map((r) => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>
                  <div style={{ fontWeight: 'bold' }}>{r.userName}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--admin-text-secondary)' }}>{r.userEmail || 'guest@example.com'}</div>
                </td>
                <td>{r.eventName || 'Event'}</td>
                <td>
                  <span style={{ color: '#fbbf24', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    {r.rating} <Star size={14} fill="#fbbf24" />
                  </span>
                </td>
                <td>{r.comment}</td>
                <td>
                  <span className={`status-pill ${r.reviewType === 'VERIFIED' ? 'status-completed' : 'status-public'}`}>
                    {r.reviewType || 'PUBLIC'}
                  </span>
                </td>
                <td>{r.date}</td>
                <td>
                  <button className="btn-danger" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8125rem' }} onClick={() => handleDeleteReview(r.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderUsersTab = () => (
    <div className="active-tab-content">
      <h1 className="admin-title">User Management</h1>
      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {usersState.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td style={{ fontWeight: 'bold' }}>{u.fullName || u.name}</td>
                <td>{u.email}</td>
                <td>
                  <span className={`status-pill ${u.role === 'ADMIN' ? 'status-pending' : 'status-completed'}`}>
                    {u.role}
                  </span>
                </td>
                <td>
                  <button className="btn-danger" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8125rem' }} onClick={() => handleDeleteUser(u.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="page-wrapper flex" style={{ padding: 0, paddingTop: '80px' }}>
      <div style={{ width: '250px', flexShrink: 0, position: 'sticky', top: '80px', height: 'calc(100vh - 80px)' }}>
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      </div>
      
      <div className="dashboard-content" style={{ flex: 1, padding: '3rem', overflowY: 'auto', minHeight: 'calc(100vh - 80px)' }}>
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'events' && renderEventsTab()}
        {activeTab === 'bookings' && renderBookingsTab()}
        {activeTab === 'payments' && renderPaymentsTab()}
        {activeTab === 'reviews' && renderReviewsTab()}
        {activeTab === 'users' && renderUsersTab()}
      </div>

      {reviewToDelete && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(2, 6, 23, 0.85)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          backdropFilter: 'blur(12px)'
        }}>
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-panel"
            style={{
              padding: '3rem 2.5rem',
              textAlign: 'center',
              maxWidth: '400px',
              width: '90%',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              background: 'rgba(15, 23, 42, 0.9)'
            }}
          >
            <h2 className="font-bold" style={{ fontSize: '1.8rem', marginBottom: '1rem', color: '#ef4444' }}>
              Delete this review?
            </h2>
            <p className="text-secondary" style={{ marginBottom: '2.5rem', fontSize: '1.1rem', lineHeight: '1.5', color: '#94a3b8' }}>
              Are you sure you want to delete this review? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <button 
                className="btn-outline" 
                onClick={() => setReviewToDelete(null)}
                style={{ flex: 1, padding: '0.75rem', borderRadius: '12px', background: 'transparent', color: '#ffffff', border: '1px solid rgba(255, 255, 255, 0.2)', cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button 
                className="btn-danger" 
                onClick={confirmDelete}
                style={{ flex: 1, padding: '0.75rem', borderRadius: '12px', background: '#ef4444', color: '#ffffff', border: 'none', cursor: 'pointer' }}
              >
                Delete
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {showDeleteSuccess && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(2, 6, 23, 0.85)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          backdropFilter: 'blur(12px)'
        }}>
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-panel"
            style={{
              padding: '3rem 2.5rem',
              textAlign: 'center',
              maxWidth: '400px',
              width: '90%',
              border: '1px solid rgba(34, 197, 94, 0.3)',
              background: 'rgba(15, 23, 42, 0.9)'
            }}
          >
            <h2 className="text-primary font-bold" style={{ fontSize: '1.8rem', marginBottom: '1rem', color: '#22c55e' }}>
              Deleted Successfully!
            </h2>
            <p className="text-secondary" style={{ marginBottom: '2rem', fontSize: '1.1rem', color: '#94a3b8' }}>
              Review deleted successfully
            </p>
            <button 
              className="btn-primary" 
              onClick={() => setShowDeleteSuccess(false)} 
              style={{ width: '100%', padding: '0.75rem', borderRadius: '12px', background: 'var(--admin-accent)', color: '#ffffff', border: 'none', cursor: 'pointer' }}
            >
              OK
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
