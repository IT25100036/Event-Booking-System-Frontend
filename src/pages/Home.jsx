import HeroSection from '../components/HeroSection';
import EventCard from '../components/EventCard';
import { useEvents } from '../context/EventContext';
import { motion } from 'framer-motion';
import './Home.css';

const Home = () => {
  const { events, loading, error } = useEvents();
  
  if (loading) return <div className="page-wrapper container"><p className="text-center" style={{paddingTop: '120px'}}>Loading events...</p></div>;
  if (error) return <div className="page-wrapper container"><p className="text-center text-danger" style={{paddingTop: '120px'}}>{error}</p></div>;

  const featuredEvents = events.slice(0, 3); // Get top 3 events

  return (
    <div className="home-page page-wrapper">
      <HeroSection />
      
      <div className="container featured-events-section">
        <div className="featured-header">
          <div>
            <h2 className="text-primary font-bold featured-title">Featured Events</h2>
            <p className="text-secondary">Don't miss out on the most anticipated events</p>
          </div>
        </div>

        <motion.div 
          className="grid grid-cols-3 gap-6"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ staggerChildren: 0.1 }}
        >
          {featuredEvents.map(event => (
            <EventCard key={event.eventID} event={event} />
          ))}
        </motion.div>
      </div>
    </div>
  );
};

export default Home;
