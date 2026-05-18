import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Star } from 'lucide-react';
import { motion } from 'framer-motion';
import './Review.css';

const EditReview = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [review, setReview] = useState(null);

  useEffect(() => {
    if (!location.state?.review) {
      navigate('/reviews');
      return;
    }
    setReview(location.state.review);
  }, [location, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!review.comment.trim()) return;

    try {
      const backendReview = {
        reviewID: review.id,
        userEmail: review.userEmail,
        userName: review.userName,
        eventID: String(review.eventId),
        eventName: review.eventName || "",
        rating: review.rating,
        comment: review.comment,
        reviewDate: new Date().toISOString().split('T')[0],
        reviewType: review.reviewType || (review.isVerified ? "VERIFIED" : "PUBLIC")
      };

      const response = await fetch(`http://localhost:8080/api/reviews/${review.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(backendReview)
      });

      if (response.ok) {
        navigate('/reviews', { state: { updatedReview: { ...review, date: backendReview.reviewDate } } });
      } else {
        console.error("Failed to update review in backend");
        // Fallback
        navigate('/reviews', { state: { updatedReview: review } });
      }
    } catch (err) {
      console.error("Error updating review:", err);
      // Fallback
      navigate('/reviews', { state: { updatedReview: review } });
    }
  };

  if (!review) return null;

  return (
    <div className="page-wrapper container" style={{ padding: '110px 1.5rem 3rem', maxWidth: '800px' }}>
      <motion.div 
        className="glass-panel" 
        style={{ padding: '2rem', width: '100%' }}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <h1 className="text-primary font-bold" style={{ fontSize: '2.5rem', marginBottom: '2rem' }}>Edit Review</h1>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" style={{ fontSize: '1.1rem' }}>Rating</label>
            <div style={{ display: 'flex', gap: '0.5rem', color: 'var(--vip-color)', cursor: 'pointer', marginBottom: '1rem' }}>
              {[1, 2, 3, 4, 5].map(star => (
                <Star 
                  key={star} 
                  size={32} 
                  fill={star <= review.rating ? 'currentColor' : 'none'} 
                  onClick={() => setReview({...review, rating: star})}
                />
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" style={{ fontSize: '1.1rem' }}>Comment</label>
            <textarea 
              className="form-control" 
              rows="6" 
              value={review.comment}
              onChange={(e) => setReview({...review, comment: e.target.value})}
              style={{ resize: 'vertical', fontSize: '1.05rem', padding: '1rem' }}
            ></textarea>
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2.5rem' }}>
            <button type="button" className="btn-outline" onClick={() => navigate('/reviews')}>Cancel</button>
            <button type="submit" className="btn-primary">Update Review</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default EditReview;
