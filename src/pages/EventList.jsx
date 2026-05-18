import { useState, useEffect } from 'react';
import EventCard from '../components/EventCard';
import SearchBar from '../components/SearchBar';
import FilterPanel from '../components/FilterPanel';
import { useEvents } from '../context/EventContext';
import { motion } from 'framer-motion';

import './EventList.css';

const EventList = () => {
  const { events: eventList, loading, error } = useEvents();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = [...new Set(eventList.map(e => e.category))];

  const filteredEvents = eventList.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          event.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || event.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="page-wrapper container event-list-page">
      <header className="page-header">
        <motion.h1 
          className="page-title gradient-text"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          Explore Events
        </motion.h1>
        <motion.p 
          className="page-subtitle"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          Discover and book tickets for the most anticipated events across Sri Lanka
        </motion.p>
      </header>

      <div className="search-filter-section">
        <SearchBar onSearch={setSearchQuery} />
        <FilterPanel 
          categories={categories} 
          selectedCategory={selectedCategory} 
          onSelectCategory={setSelectedCategory} 
        />
      </div>

      {loading && (
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
          <p className="text-secondary">Loading events...</p>
        </div>
      )}
      
      {error && (
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', color: 'var(--danger-color)' }}>
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && filteredEvents.length === 0 ? (
        <motion.div 
          className="glass-panel no-results"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <h3>No events found matching your criteria.</h3>
          <p>Try adjusting your search or filters.</p>
        </motion.div>
      ) : !loading && !error ? (
        <motion.div 
          className="events-grid"
          layout
        >
          {filteredEvents.map(event => (
            <motion.div
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              key={event.eventID}
            >
              <EventCard event={event} />
            </motion.div>
          ))}
        </motion.div>
      ) : null}

    </div>
  );
};

export default EventList;
