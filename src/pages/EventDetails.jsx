import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useEvents } from '../context/EventContext';
import { reviews } from '../data/reviews';
import ReviewCard from '../components/ReviewCard';
import { Calendar, Clock, MapPin, Tag, Users, ChevronLeft } from 'lucide-react';
import { motion } from 'framer-motion';

import './EventDetails.css';

const EventDetails = () => {
  const { id } = useParams();
  const { events, loading, error } = useEvents();
  const event = events.find(e => e.eventID === parseInt(id));
  const eventReviews = reviews.filter(r => r.eventId === parseInt(id));

  if (loading) return <div className="page-wrapper container"><p className="text-center" style={{paddingTop: '120px'}}>Loading event details...</p></div>;
  if (error) return <div className="page-wrapper container"><p className="text-center text-danger" style={{paddingTop: '120px'}}>{error}</p></div>;

  if (!event) return <div className="page-wrapper container"><h2 className="text-center">Event Not Found</h2></div>;

  return (
    <div className="page-wrapper event-details-page">
      <div className="event-hero">
        <img src={event.image} alt={event.title} className="hero-image" />
        <div className="hero-overlay" />
        <div className="container hero-content">
          <Link to="/events" className="back-link">
            <ChevronLeft size={20} /> Back to Events
          </Link>
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <span className="category-badge"><Tag size={14} /> {event.category}</span>
            <h1 className="event-main-title">{event.title}</h1>
          </motion.div>
        </div>
      </div>
      
      <div className="container main-content">
        <div className="details-grid">
          <motion.div 
            className="details-left"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <section className="description-section glass-panel">
              <h2 className="section-title">About the Event</h2>
              <p className="description-text">{event.description}</p>
              
                <div className="available-sessions-section">
                  <h3 className="sub-section-title">Available Sessions</h3>
                  <div className="sessions-static-list">
                    {event.dates.map((date, index) => (
                      <div key={index} className="session-static-item glass-panel">
                        <div className="session-detail">
                          <Calendar size={18} className="text-primary" />
                          <span className="detail-label">Date:</span>
                          <span className="detail-value">{date}</span>
                        </div>
                        <div className="session-detail">
                          <Clock size={18} className="text-primary" />
                          <span className="detail-label">Time:</span>
                          <span className="detail-value">{event.times[index]}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
            </section>

            <section className="reviews-section">
              <h2 className="section-title">Reviews</h2>
              {eventReviews.length > 0 ? (
                <div className="reviews-grid">
                  {eventReviews.map(review => (
                    <ReviewCard key={review.id} review={review} />
                  ))}
                </div>
              ) : (
                <p className="no-reviews">No reviews yet for this event.</p>
              )}
            </section>
          </motion.div>
          
          <motion.div 
            className="details-right"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="booking-card glass-panel sticky-top">
              <p className="price-label">Tickets from</p>
              <h2 className="price-value">LKR {event.price}</h2>
              <div className="booking-features">
                <p>✓ Instant Confirmation</p>
                <p>✓ Digital Ticket</p>
                <p>✓ Secure Payment</p>
              </div>
              <Link 
                to={`/select-session/${event.eventID}`}
                className="btn-primary full-width"
              >
                Continue
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

    </div>
  );
};

export default EventDetails;
