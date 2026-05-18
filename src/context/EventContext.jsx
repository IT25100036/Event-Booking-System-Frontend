import { createContext, useContext, useState, useEffect } from 'react';
import { events as fallbackEvents } from '../data/events';

const EventContext = createContext();

export const useEvents = () => useContext(EventContext);

export const EventProvider = ({ children }) => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8080/api/events');
      if (response.ok) {
        let data = await response.json();
        
        // Map backend event structure to match frontend expectations
        // The backend returns a sessions array,
        // but frontend components expect arrays for dates and times
        data = data.map(event => ({
          ...event,
          eventID: parseInt(event.eventID), // ensure eventID is a number as previously expected
          dates: event.sessions ? event.sessions.map(s => s.date) : [],
          times: event.sessions ? event.sessions.map(s => s.time) : [],
        }));

        setEvents(data);
        setError(null);
      } else {
        console.warn('Failed to fetch events from server, using fallback');
        setEvents(fallbackEvents);
        setError(null);
      }
    } catch (err) {
      console.error("Error fetching events:", err);
      console.warn("Backend unavailable. Using fallback static data.");
      setEvents(fallbackEvents);
      setError(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  return (
    <EventContext.Provider value={{ events, loading, error, refreshEvents: fetchEvents }}>
      {children}
    </EventContext.Provider>
  );
};
