import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { EventProvider } from './context/EventContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import EditProfile from './pages/EditProfile';
import EventList from './pages/EventList';
import EventDetails from './pages/EventDetails';
import SeatSelection from './pages/SeatSelection';
import SelectedSeats from './pages/SelectedSeats';
import Booking from './pages/Booking';
import BookingConfirmation from './pages/BookingConfirmation';
import Payment from './pages/Payment';
import BookingHistory from './pages/BookingHistory';
import Notification from './pages/Notification';
import Review from './pages/Review';
import AdminDashboard from './pages/AdminDashboard';
import AdminSupportDesk from './pages/AdminSupportDesk';
import ForgotPassword from './pages/ForgotPassword';
import SessionSelection from './pages/SessionSelection';
import SelectedSession from './pages/SelectedSession';
import CardPayment from './pages/CardPayment';
import CashPayment from './pages/CashPayment';
import SupportDesk from './pages/SupportDesk';
import EditReview from './pages/EditReview';
import Payments from './pages/Payments';
import AdminPayments from './pages/AdminPayments';
import { useEffect } from 'react';

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

function App() {
  return (
    <EventProvider>
      <AuthProvider>
        <Router>
          <ScrollToTop />
          <div className="animated-bg-particles"></div>
          <video autoPlay loop muted playsInline className="video-background">
            <source src="/bg-video.mp4" type="video/mp4" />
          </video>
          <div className="bg-overlay"></div>
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/edit-profile" element={<EditProfile />} />
            <Route path="/events" element={<EventList />} />
            <Route path="/events/:id" element={<EventDetails />} />
            <Route path="/select-session/:id" element={<SessionSelection />} />
            <Route path="/selected-session" element={<SelectedSession />} />
            <Route path="/seats" element={<SeatSelection />} />
            <Route path="/selected-seats" element={<SelectedSeats />} />
            <Route path="/booking" element={<Booking />} />
            <Route path="/booking-confirmation" element={<BookingConfirmation />} />
            <Route path="/payment" element={<Payment />} />
            <Route path="/payment/card" element={<CardPayment />} />
            <Route path="/payment/cash" element={<CashPayment />} />
            <Route path="/payments" element={<Payments />} />
            <Route path="/history" element={<BookingHistory />} />
            <Route path="/notifications" element={<Notification />} />
            <Route path="/reviews" element={<Review />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/payments" element={<AdminPayments />} />
            <Route path="/admin/support-desk" element={<AdminSupportDesk />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/support" element={<SupportDesk />} />
            <Route path="/edit-review" element={<EditReview />} />
          </Routes>
          <Footer />
        </Router>
      </AuthProvider>
    </EventProvider>
  );
}

export default App;
