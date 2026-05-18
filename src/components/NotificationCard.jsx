import { Bell, CheckCircle, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';

const NotificationCard = ({ notification, onMarkAsRead, onDelete }) => {
  return (
    <motion.div 
      className={`glass-panel ${notification.read ? 'opacity-70' : ''}`}
      style={{ padding: '1rem', marginBottom: '1rem', display: 'flex', gap: '1rem', alignItems: 'flex-start', position: 'relative' }}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: notification.read ? 0.7 : 1, x: 0 }}
    >
      <div style={{ padding: '0.5rem', background: notification.read ? 'rgba(255,255,255,0.1)' : 'rgba(249, 115, 22, 0.2)', borderRadius: '50%', color: notification.read ? 'var(--text-secondary)' : 'var(--primary-accent)' }}>
        <Bell size={20} />
      </div>
      <div style={{ flex: 1 }}>
        <h4 style={{ marginBottom: '0.25rem', color: 'var(--text-primary)' }}>{notification.title}</h4>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>{notification.message}</p>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
          {new Date(notification.date).toLocaleString()}
        </span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'flex-end', justifyContent: 'center' }}>
        {!notification.read && (
          <button 
            onClick={() => onMarkAsRead(notification.id)}
            style={{ background: 'transparent', border: 'none', color: 'var(--success-color)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem' }}
          >
            <CheckCircle size={16} /> Mark as read
          </button>
        )}
        <button 
          onClick={() => onDelete(notification.id)}
          style={{ background: 'transparent', border: 'none', color: 'var(--danger-color)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem' }}
        >
          <Trash2 size={16} /> Delete
        </button>
      </div>
    </motion.div>
  );
};

export default NotificationCard;
