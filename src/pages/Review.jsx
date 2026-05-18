import { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { reviews as initialReviews } from '../data/reviews';
import { useEvents } from '../context/EventContext';
import { useAuth } from '../context/AuthContext';
import { Star } from 'lucide-react';
import ReviewCard from '../components/ReviewCard';
import { motion } from 'framer-motion';
import './Review.css';

const Review = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { events, loading: eventsLoading } = useEvents();
  const [reviews, setReviews] = useState(initialReviews);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [guestName, setGuestName] = useState('');
  const [reviewToDelete, setReviewToDelete] = useState(null);
  const [showDeleteSuccess, setShowDeleteSuccess] = useState(false);

  useEffect(() => {
    if (!eventsLoading && events.length > 0 && !selectedEventId) {
      setSelectedEventId(events[0].eventID);
    }
  }, [events, eventsLoading, selectedEventId]);

  const fetchReviews = useCallback(async () => {
    if (!selectedEventId) return;
    try {
      const response = await fetch(`http://localhost:8080/api/reviews/event/${selectedEventId}`);
      if (response.ok) {
        const data = await response.json();
        const mappedReviews = data.map(r => ({
          id: r.reviewID,
          eventId: parseInt(r.eventID || selectedEventId),
          userId: r.userEmail,
          userEmail: r.userEmail,
          userName: r.userName || 'Guest User',
          isVerified: r.reviewType === 'VERIFIED',
          rating: r.rating,
          comment: r.comment,
          date: r.reviewDate,
          eventName: r.eventName,
          reviewType: r.reviewType
        }));
        setReviews(mappedReviews);
      }
    } catch (err) {
      console.error("Failed to fetch reviews:", err);
    }
  }, [selectedEventId]);

  useEffect(() => {
    if (location.state?.updatedReview) {
      fetchReviews();
      navigate('/reviews', { replace: true, state: {} });
    }
  }, [location.state, navigate, fetchReviews]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const [showSuccess, setShowSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;

    const storedUser = localStorage.getItem('currentUser');
    const currentUser = storedUser ? JSON.parse(storedUser) : null;

    const userEmail = currentUser ? currentUser.email : "guest@example.com";
    const userName = currentUser ? currentUser.name : (guestName.trim() || "Guest User");
    const reviewType = currentUser ? "VERIFIED" : "PUBLIC";

    const selectedEvent = events.find(ev => String(ev.eventID) === String(selectedEventId));
    const eventName = selectedEvent ? selectedEvent.title : "Event";

    const reviewId = Date.now();
    const compId = `${selectedEventId}_${reviewId}`;

    const backendReview = {
      reviewID: compId,
      userEmail: userEmail,
      userName: userName,
      eventID: selectedEventId,
      eventName: eventName,
      rating: rating,
      comment: comment,
      reviewDate: new Date().toISOString().split('T')[0],
      reviewType: reviewType
    };

    const newReview = {
      id: compId,
      eventId: parseInt(selectedEventId),
      userId: currentUser ? currentUser.userID : `guest-${Date.now()}`,
      userEmail: userEmail,
      userName: userName,
      isVerified: reviewType === "VERIFIED",
      rating,
      comment,
      date: backendReview.reviewDate,
      eventName: eventName,
      reviewType: reviewType
    };

    try {
      const response = await fetch('http://localhost:8080/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(backendReview)
      });

      if (!response.ok) throw new Error('Failed to save review');

      setReviews([newReview, ...reviews]);
      setShowSuccess(true);
    } catch (error) {
      console.error('Error saving review:', error);
      // Fallback in case backend is not running
      setReviews([newReview, ...reviews]);
      setShowSuccess(true);
    }
  };

  const handleSuccessOk = () => {
    setShowSuccess(false);
    setComment('');
    setRating(5);
    if (!user) setGuestName('');
  };

  const handleDeleteReview = (reviewId) => {
    setReviewToDelete(reviewId);
  };

  const confirmDelete = async () => {
    if (!reviewToDelete) return;
    try {
      const response = await fetch(`http://localhost:8080/api/reviews/${reviewToDelete}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        setReviews(reviews.filter(r => r.id !== reviewToDelete));
        setReviewToDelete(null);
        setShowDeleteSuccess(true);
      } else {
        console.error("Failed to delete review on backend");
      }
    } catch (err) {
      console.error("Error deleting review:", err);
      // Fallback
      setReviews(reviews.filter(r => r.id !== reviewToDelete));
      setReviewToDelete(null);
      setShowDeleteSuccess(true);
    }
  };

  const handleEditReview = (review) => {
    navigate('/edit-review', { state: { review } });
  };


  const filteredReviews = reviews.filter(r => r.eventId === parseInt(selectedEventId));

  if (eventsLoading) return <div className="page-wrapper container" style={{ paddingTop: '110px' }}><p>Loading events...</p></div>;

  return (
    <div className="page-wrapper container" style={{ padding: '110px 1.5rem 3rem', maxWidth: '800px' }}>
      <h1 className="text-primary font-bold" style={{ fontSize: '2.5rem', marginBottom: '2rem' }}>Reviews</h1>
      
      <div className="glass-panel" style={{ padding: '2rem', marginBottom: '3rem' }}>
        <h3 style={{ marginBottom: '1.5rem' }}>Write a Review</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Select Event</label>
            <select 
              className="form-control" 
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              style={{ appearance: 'none', background: 'rgba(15, 23, 42, 0.6)' }}
            >
              {events.map(event => (
                <option key={event.eventID} value={event.eventID} style={{ background: 'var(--bg-color)' }}>
                  {event.title}
                </option>
              ))}
            </select>
          </div>

          {!user && (
            <div className="form-group">
              <label className="form-label">Your Name (Optional)</label>
              <input 
                type="text" 
                className="form-control" 
                value={guestName} 
                onChange={(e) => setGuestName(e.target.value)} 
                placeholder="Enter your name" 
              />
            </div>
          )}
          
          <div className="form-group">
            <label className="form-label">Rating</label>
            <div style={{ display: 'flex', gap: '0.5rem', color: 'var(--vip-color)', cursor: 'pointer' }}>
              {[1, 2, 3, 4, 5].map(star => (
                <Star 
                  key={star} 
                  size={24} 
                  fill={star <= rating ? 'currentColor' : 'none'} 
                  onClick={() => setRating(star)}
                />
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Comment</label>
            <textarea 
              className="form-control" 
              rows="4" 
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience..."
              style={{ resize: 'vertical' }}
            ></textarea>
          </div>

          <button type="submit" className="btn-primary">
            Submit Review
          </button>
        </form>
      </div>

      <div>
        <h3 style={{ marginBottom: '1.5rem' }}>Community Reviews</h3>
        {filteredReviews.length === 0 ? (
          <p className="text-secondary">No reviews for this event yet. Be the first to review!</p>
        ) : (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {filteredReviews.map(review => (
              <ReviewCard 
                key={review.id} 
                review={review} 
                currentUser={user} 
                onDelete={handleDeleteReview} 
                onEdit={handleEditReview}
              />
            ))}
          </motion.div>
        )}
      </div>
      {showSuccess && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15, 23, 42, 0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          backdropFilter: 'blur(8px)'
        }}>
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-panel"
            style={{
              padding: '3rem',
              textAlign: 'center',
              maxWidth: '400px',
              width: '90%',
              border: '1px solid rgba(249, 115, 22, 0.3)'
            }}
          >
            <h2 className="text-primary font-bold" style={{ fontSize: '1.8rem', marginBottom: '1rem', color: 'var(--primary-accent)' }}>
              Review Submitted Successfully!
            </h2>
            <p className="text-secondary" style={{ marginBottom: '2rem', fontSize: '1.1rem' }}>
              Thank you for sharing your feedback.
            </p>
            <button className="btn-primary" onClick={handleSuccessOk} style={{ width: '100%' }}>
              OK
            </button>
          </motion.div>
        </div>
      )}

      {reviewToDelete && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15, 23, 42, 0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          backdropFilter: 'blur(8px)'
        }}>
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-panel"
            style={{
              padding: '3rem 2.5rem',
              textAlign: 'center',
              maxWidth: '400px',
              width: '90%',
              border: '1px solid rgba(239, 68, 68, 0.3)'
            }}
          >
            <h2 className="font-bold" style={{ fontSize: '1.8rem', marginBottom: '1rem', color: 'var(--danger-color)' }}>
              Delete Review?
            </h2>
            <p className="text-secondary" style={{ marginBottom: '2.5rem', fontSize: '1.1rem', lineHeight: '1.5' }}>
              Are you sure you want to delete this review? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <button 
                className="btn-outline" 
                onClick={() => setReviewToDelete(null)}
                style={{ flex: 1, padding: '0.75rem' }}
              >
                Cancel
              </button>
              <button 
                className="btn-primary" 
                onClick={confirmDelete}
                style={{ flex: 1, padding: '0.75rem', background: 'var(--danger-color)', borderColor: 'var(--danger-color)' }}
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
          background: 'rgba(15, 23, 42, 0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          backdropFilter: 'blur(8px)'
        }}>
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-panel"
            style={{
              padding: '3rem 2.5rem',
              textAlign: 'center',
              maxWidth: '400px',
              width: '90%',
              border: '1px solid rgba(249, 115, 22, 0.3)'
            }}
          >
            <h2 className="text-primary font-bold" style={{ fontSize: '1.8rem', marginBottom: '1rem', color: 'var(--primary-accent)' }}>
              Deleted Successfully!
            </h2>
            <p className="text-secondary" style={{ marginBottom: '2rem', fontSize: '1.1rem' }}>
              Your review has been successfully deleted.
            </p>
            <button 
              className="btn-primary" 
              onClick={() => setShowDeleteSuccess(false)} 
              style={{ width: '100%' }}
            >
              OK
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Review;
