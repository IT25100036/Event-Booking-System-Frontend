import { useState, useEffect } from 'react';
import NotificationCard from '../components/NotificationCard';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import './Notification.css';

const Notification = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user) {
      console.log("[FRONTEND DEBUG] Current Logged User Object:", user);
      fetchNotifications();
    }
  }, [user]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      // Requirement 7: Use fallback for userKey
      const userKey = user?.email || user?.userEmail || user?.userID || user?.id;
      
      // Requirement 10: Specific console log
      console.log("Fetching notifications for:", userKey);
      
      // Requirement 6: Call API using userKey (which prefers email)
      const response = await fetch(`http://localhost:8080/api/notifications/user/${userKey}`);
      if (!response.ok) throw new Error('Failed to fetch notifications');
      const data = await response.json();
      console.log("[FRONTEND DEBUG] Notification API Response:", data);
      
      // Map backend fields to frontend fields
      const mappedData = data.map(n => ({
        id: n.notificationID,
        title: n.title,
        message: n.message,
        date: n.notificationDateTime,
        read: n.read,
        userId: n.userEmail // Map from backend userEmail
      }));
      
      setNotifications(mappedData.reverse()); // Show newest first
      setError(null);
    } catch (err) {
      console.error('Error fetching notifications:', err);
      setError('Failed to load notifications. Please try again later.');
    } finally {
      setLoading(false);
    }
  };



  const handleMarkAsRead = async (id) => {
    try {
      const response = await fetch(`http://localhost:8080/api/notifications/${id}/read`, {
        method: 'PUT'
      });
      if (response.ok) {
        setNotifications(prev => prev.map(n => 
          n.id === id ? { ...n, read: true } : n
        ));
      }
    } catch (err) {
      console.error('Error marking as read:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    const unreadNotifications = notifications.filter(n => !n.read);
    for (const n of unreadNotifications) {
      await handleMarkAsRead(n.id);
    }
  };

  const handleDeleteNotification = async (id) => {
    try {
      const response = await fetch(`http://localhost:8080/api/notifications/${id}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        setNotifications(prev => prev.filter(n => n.id !== id));
      }
    } catch (err) {
      console.error('Error deleting notification:', err);
    }
  };

  if (!user) return <div className="page-wrapper container" style={{ paddingTop: '110px' }}><p>Please login to view notifications.</p></div>;

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="page-wrapper container" style={{ padding: '110px 1.5rem 3rem', maxWidth: '800px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 className="text-primary font-bold" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Notifications</h1>
          <p className="text-secondary">You have {unreadCount} unread messages</p>
        </div>
        {unreadCount > 0 && (
          <button className="btn-outline" onClick={handleMarkAllAsRead}>Mark all as read</button>
        )}
      </div>

      {error && (
        <div className="glass-panel" style={{ padding: '1rem', textAlign: 'center', color: 'var(--danger-color)', marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
          <p className="text-secondary">Loading notifications...</p>
        </div>
      ) : notifications.length === 0 ? (
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
          <p className="text-secondary">No notifications found.</p>
        </div>
      ) : (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ staggerChildren: 0.1 }}
        >
          {notifications.map(notification => (
            <NotificationCard 
              key={notification.id} 
              notification={notification} 
              onMarkAsRead={handleMarkAsRead} 
              onDelete={handleDeleteNotification}
            />
          ))}
        </motion.div>
      )}
    </div>
  );
};

export default Notification;

