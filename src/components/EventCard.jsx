import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, Tag } from 'lucide-react';
import { motion } from 'framer-motion';
import './EventCard.css';

const EventCard = ({ event }) => {
  return (
    <motion.div 
      className="event-card glass-panel"
      whileHover={{ y: -10, boxShadow: '0 15px 30px rgba(0,0,0,0.5)' }}
      transition={{ type: 'spring', stiffness: 300 }}
    >
      <div className="event-image-container">
        <img 
          src={event.image} 
          alt={event.title} 
          className="event-image" 
          onError={(e) => {
            e.target.onerror = null; 
            e.target.src = "/images/default.jpg";
          }}
        />
        <div className="event-category">
          <Tag size={14} /> {event.category}
        </div>
      </div>
      <div className="event-details">
        <h3 className="event-title">{event.title}</h3>
        <div className="event-info">
          <p><Calendar size={16} className="text-primary" /> {event.dates[0]}</p>
          <p><Clock size={16} className="text-primary" /> {event.times[0]}</p>
          <p className="sessions-badge">{event.dates.length} Sessions Available</p>
          <p className="event-location"><MapPin size={16} className="text-primary" /> {event.location}</p>
        </div>
        <div className="event-footer">
          <div className="event-price">
            <span className="price-label">Price</span>
            <span className="price-amount">LKR {event.price}</span>
          </div>
          <Link to={`/events/${event.eventID}`} className="btn-primary btn-sm">
            Details
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default EventCard;
