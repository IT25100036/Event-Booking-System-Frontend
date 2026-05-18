import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CreditCard, 
  Banknote, 
  Search, 
  Download, 
  Eye, 
  CheckCircle2, 
  AlertCircle, 
  XCircle, 
  TrendingUp, 
  Calendar, 
  Ticket,
  Printer,
  ChevronRight
} from 'lucide-react';
import './Payments.css';

const Payments = () => {
  const { user } = useAuth();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  
  // Modal states
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  useEffect(() => {
    const fetchPayments = async () => {
      const email = user?.email || user?.userID || user?.id;
      if (!email) return;

      try {
        const response = await fetch(`http://localhost:8080/api/payments/user/${email}`);
        if (!response.ok) throw new Error('Failed to fetch payments');
        const data = await response.json();
        
        // Sort by dateTime descending
        data.sort((a, b) => new Date(b.dateTime) - new Date(a.dateTime));
        setPayments(data);
      } catch (error) {
        console.error('Error loading payments:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPayments();
  }, [user]);

  // Statistics calculation
  const stats = {
    totalCount: payments.length,
    totalVolume: payments.filter(p => p.status === 'SUCCESS').reduce((sum, p) => sum + p.amount, 0),
    successCount: payments.filter(p => p.status === 'SUCCESS').length,
    pendingCount: payments.filter(p => p.status === 'PENDING').length,
    failedCount: payments.filter(p => p.status === 'FAILED').length
  };

  // Filter & Search logic
  const filteredPayments = payments.filter(p => {
    const matchesSearch = p.eventName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.paymentId.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || p.status.toUpperCase() === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status) => {
    switch (status.toUpperCase()) {
      case 'SUCCESS':
        return <span className="status-badge success"><CheckCircle2 size={14} /> Success</span>;
      case 'PENDING':
        return <span className="status-badge pending"><AlertCircle size={14} /> Pending</span>;
      case 'FAILED':
        return <span className="status-badge failed"><XCircle size={14} /> Failed</span>;
      case 'CANCELLED':
      default:
        return <span className="status-badge cancelled"><XCircle size={14} /> Cancelled</span>;
    }
  };

  const getMethodIcon = (method) => {
    if (method.toUpperCase() === 'CARD') {
      return <CreditCard size={18} className="method-icon card-color" />;
    }
    return <Banknote size={18} className="method-icon cash-color" />;
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  if (!user) {
    return (
      <div className="page-wrapper container payments-page-container">
        <div className="glass-panel text-center error-panel">
          <h2>Access Denied</h2>
          <p className="text-secondary">Please sign in to view your billing history.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper container payments-page-container">
      {/* Header */}
      <motion.div 
        className="payments-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="page-title gradient-text">Payment Dashboard</h1>
        <p className="event-subtitle">Manage, view, and download receipts for all event purchases</p>
      </motion.div>

      {/* Statistics Cards */}
      <div className="payments-stats-grid">
        <motion.div 
          className="payments-stat-card glass-panel"
          whileHover={{ y: -5 }}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.05 }}
        >
          <div className="stat-icon-wrap volume">
            <TrendingUp size={24} />
          </div>
          <div className="stat-details">
            <span className="stat-label">Total Invested</span>
            <h3 className="stat-value text-primary">LKR {stats.totalVolume.toLocaleString()}</h3>
          </div>
        </motion.div>

        <motion.div 
          className="payments-stat-card glass-panel animate-border-success"
          whileHover={{ y: -5 }}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          <div className="stat-icon-wrap success">
            <CheckCircle2 size={24} />
          </div>
          <div className="stat-details">
            <span className="stat-label">Successful Purchases</span>
            <h3 className="stat-value text-success">{stats.successCount} Payments</h3>
          </div>
        </motion.div>

        <motion.div 
          className="payments-stat-card glass-panel animate-border-pending"
          whileHover={{ y: -5 }}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15 }}
        >
          <div className="stat-icon-wrap pending">
            <AlertCircle size={24} />
          </div>
          <div className="stat-details">
            <span className="stat-label">Pending Venue Payments</span>
            <h3 className="stat-value text-warning">{stats.pendingCount} Bookings</h3>
          </div>
        </motion.div>

        <motion.div 
          className="payments-stat-card glass-panel"
          whileHover={{ y: -5 }}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <div className="stat-icon-wrap failed">
            <XCircle size={24} />
          </div>
          <div className="stat-details">
            <span className="stat-label">Cancelled / Failed</span>
            <h3 className="stat-value text-secondary">{stats.failedCount} Bills</h3>
          </div>
        </motion.div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="payments-toolbar glass-panel">
        <div className="search-box-wrapper">
          <Search size={18} className="search-icon" />
          <input 
            type="text" 
            placeholder="Search by Payment ID or Event..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="payments-search-input"
          />
        </div>

        <div className="filter-pills">
          {['ALL', 'SUCCESS', 'PENDING', 'CANCELLED', 'FAILED'].map(filter => (
            <button
              key={filter}
              className={`filter-pill ${statusFilter === filter ? 'active' : ''}`}
              onClick={() => setStatusFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Main Payment Log List */}
      <div className="payments-log-section">
        {loading ? (
          <div className="glass-panel text-center padding-xl">
            <div className="spinner"></div>
            <p className="text-secondary" style={{ marginTop: '1rem' }}>Loading billing statements...</p>
          </div>
        ) : filteredPayments.length === 0 ? (
          <div className="glass-panel text-center padding-xl empty-panel">
            <Ticket size={48} className="text-secondary" style={{ margin: '0 auto 1rem' }} />
            <h3>No Billing Records Found</h3>
            <p className="text-secondary">It seems there are no matching payment logs stored in your history.</p>
          </div>
        ) : (
          <div className="payments-grid">
            <AnimatePresence>
              {filteredPayments.map((p, index) => (
                <motion.div
                  key={p.paymentId}
                  className="payment-card-row glass-panel"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ scale: 1.01 }}
                >
                  <div className="payment-card-left">
                    <div className="payment-method-badge">
                      {getMethodIcon(p.paymentMethod)}
                      <span>{p.paymentMethod}</span>
                    </div>

                    <div className="payment-title-group">
                      <h3>{p.eventName}</h3>
                      <div className="payment-meta">
                        <span className="meta-item id-badge">{p.paymentId}</span>
                        <span className="meta-item"><Calendar size={12} /> {p.dateTime}</span>
                      </div>
                    </div>
                  </div>

                  <div className="payment-card-right">
                    <div className="payment-price-status">
                      <h4 className="text-primary font-bold">LKR {p.amount.toLocaleString()}</h4>
                      {getStatusBadge(p.status)}
                    </div>

                    <div className="payment-actions-group">
                      <button 
                        className="btn-action view-btn" 
                        onClick={() => {
                          setSelectedPayment(p);
                          setShowDetailsModal(true);
                        }}
                        title="View Audit Details"
                      >
                        <Eye size={16} /> Details
                      </button>
                      
                      <button 
                        className="btn-action download-btn" 
                        onClick={() => {
                          setSelectedPayment(p);
                          setShowReceiptModal(true);
                        }}
                        title="Download Invoices"
                      >
                        <Download size={16} /> Receipt
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* RECEIPT MODAL */}
      <AnimatePresence>
        {showReceiptModal && selectedPayment && (
          <div className="modal-backdrop" onClick={() => setShowReceiptModal(false)}>
            <motion.div 
              className="modal-content receipt-modal glass-panel print-area"
              onClick={(e) => e.stopPropagation()}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              <div className="receipt-border-top"></div>
              
              <div className="receipt-header text-center">
                <h2 className="receipt-logo text-primary">TicketPro</h2>
                <p className="text-secondary">E-Ticket Purchase Receipt</p>
                <div className="receipt-qr-stub">QR-VERIFIED</div>
              </div>

              <div className="receipt-body">
                <div className="receipt-row-main text-center">
                  <span className="text-secondary uppercase">Amount Paid</span>
                  <h1 className="text-white text-3xl font-bold">LKR {selectedPayment.amount.toLocaleString()}</h1>
                </div>

                <div className="receipt-divider"></div>

                <div className="receipt-details-list">
                  <div className="receipt-details-row">
                    <span className="label">Payment ID</span>
                    <span className="value text-primary">{selectedPayment.paymentId}</span>
                  </div>
                  <div className="receipt-details-row">
                    <span className="label">Event Name</span>
                    <span className="value">{selectedPayment.eventName}</span>
                  </div>
                  <div className="receipt-details-row">
                    <span className="label">Billed To</span>
                    <span className="value">{selectedPayment.userEmail}</span>
                  </div>
                  <div className="receipt-details-row">
                    <span className="label">Payment Method</span>
                    <span className="value highlight">{selectedPayment.paymentMethod}</span>
                  </div>
                  <div className="receipt-details-row">
                    <span className="label">Transaction Date</span>
                    <span className="value">{selectedPayment.dateTime}</span>
                  </div>
                  <div className="receipt-details-row">
                    <span className="label">Payment Status</span>
                    <span className="value">{getStatusBadge(selectedPayment.status)}</span>
                  </div>
                </div>

                <div className="receipt-divider"></div>
                
                <p className="receipt-footer text-center text-secondary">
                  Thank you for booking with TicketPro! This receipt serves as validation. Present this sheet at venue doors for access.
                </p>
              </div>

              <div className="modal-actions-footer no-print">
                <button className="btn-outline" onClick={() => setShowReceiptModal(false)}>Close</button>
                <button className="btn-primary" onClick={handlePrintReceipt}>
                  <Printer size={16} /> Print Receipt
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* VIEW DETAILS MODAL */}
      <AnimatePresence>
        {showDetailsModal && selectedPayment && (
          <div className="modal-backdrop" onClick={() => setShowDetailsModal(false)}>
            <motion.div 
              className="modal-content details-modal glass-panel"
              onClick={(e) => e.stopPropagation()}
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 50, opacity: 0 }}
            >
              <div className="details-modal-header">
                <h2>Transaction Audit Log</h2>
                <button className="close-x-btn" onClick={() => setShowDetailsModal(false)}>×</button>
              </div>

              <div className="details-modal-body">
                <div className="audit-card glass-panel">
                  <h4>Transaction Status</h4>
                  <div className="audit-status-strip">
                    {getStatusBadge(selectedPayment.status)}
                    <span className="text-secondary">{selectedPayment.dateTime}</span>
                  </div>
                </div>

                <div className="details-meta-block">
                  <div className="meta-cell">
                    <span className="meta-label">Payment ID</span>
                    <span className="meta-val font-mono">{selectedPayment.paymentId}</span>
                  </div>
                  <div className="meta-cell">
                    <span className="meta-label">Method</span>
                    <span className="meta-val">{selectedPayment.paymentMethod}</span>
                  </div>
                  <div className="meta-cell">
                    <span className="meta-label">Amount</span>
                    <span className="meta-val text-primary font-bold">LKR {selectedPayment.amount.toLocaleString()}</span>
                  </div>
                </div>

                <div className="audit-timeline">
                  <h4 style={{ marginBottom: '1rem' }}>Processing Pipeline</h4>
                  
                  <div className="timeline-item completed">
                    <div className="timeline-icon">1</div>
                    <div className="timeline-content">
                      <h5>Ticket Selected & Reserved</h5>
                      <p className="text-secondary">Seat grid validated and blocked for 10 minutes.</p>
                    </div>
                  </div>

                  <div className="timeline-item completed">
                    <div className="timeline-icon">2</div>
                    <div className="timeline-content">
                      <h5>Gateway Handshake Success</h5>
                      <p className="text-secondary">Routed via secure REST controller mappings.</p>
                    </div>
                  </div>

                  <div className={`timeline-item ${selectedPayment.status !== 'FAILED' ? 'completed' : 'failed'}`}>
                    <div className="timeline-icon">3</div>
                    <div className="timeline-content">
                      <h5>Invoice State Committed</h5>
                      <p className="text-secondary">
                        Written successfully to local flat storage sheets. Status logged as <strong>{selectedPayment.status}</strong>.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="modal-actions-footer">
                <button className="btn-primary" style={{ width: '100%' }} onClick={() => setShowDetailsModal(false)}>Close Details</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Payments;
