import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import DashboardStatCard from '../components/DashboardStatCard';
import { MessageSquare, AlertCircle, CheckCircle, XCircle, Search, Filter, Eye, Trash2, Send } from 'lucide-react';
import './AdminSupportDesk.css';

const mapStatusToFrontend = (s) => {
  if (!s) return 'Pending';
  const norm = s.toUpperCase();
  if (norm === 'PENDING') return 'Pending';
  if (norm === 'IN_PROGRESS' || norm === 'IN PROGRESS') return 'In Progress';
  if (norm === 'RESOLVED') return 'Resolved';
  if (norm === 'CLOSED') return 'Closed';
  return s;
};

const mapStatusToBackend = (s) => {
  if (!s) return 'PENDING';
  const norm = s.toUpperCase();
  if (norm === 'PENDING') return 'PENDING';
  if (norm === 'IN PROGRESS' || norm === 'IN_PROGRESS') return 'IN_PROGRESS';
  if (norm === 'RESOLVED') return 'RESOLVED';
  if (norm === 'CLOSED') return 'CLOSED';
  return s;
};

const AdminSupportDesk = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  
  // Modal state
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [statusUpdate, setStatusUpdate] = useState('');

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const response = await fetch('http://localhost:8080/api/support');
        if (response.ok) {
          const data = await response.json();
          setTickets(data.map(t => ({
            id: t.supportID || t.ticketId,
            userName: t.userName,
            email: t.email,
            bookingId: t.bookingId || '-',
            category: t.category,
            subject: t.subject,
            description: t.description || t.message || '',
            status: mapStatusToFrontend(t.status),
            createdDate: t.createdDate || t.date || '',
            reply: ''
          })));
        }
      } catch (err) {
        console.warn("Backend unavailable", err);
      }
    };
    if (user?.role === 'ADMIN') {
      fetchTickets();
    }
  }, [user]);

  if (!user || user.role !== 'ADMIN') {
    return <Navigate to="/login" />;
  }

  // Derived stats
  const totalTickets = tickets.length;
  const pendingTickets = tickets.filter(t => t.status === 'Pending').length;
  const inProgressTickets = tickets.filter(t => t.status === 'In Progress').length;
  const resolvedTickets = tickets.filter(t => t.status === 'Resolved').length;
  const closedTickets = tickets.filter(t => t.status === 'Closed').length;

  // Filter logic
  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch = 
      ticket.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.email.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = filterCategory === 'All' || ticket.category === filterCategory;
    const matchesStatus = filterStatus === 'All' || ticket.status === filterStatus;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Action handlers
  const handleDeleteTicket = async (id) => {
    if (window.confirm('Are you sure you want to delete this ticket?')) {
      try {
        const response = await fetch(`http://localhost:8080/api/support/${id}`, {
          method: 'DELETE'
        });
        if (response.ok) {
          setTickets(tickets.filter(t => t.id !== id));
          if (selectedTicket?.id === id) setSelectedTicket(null);
        } else {
          console.error("Failed to delete ticket on backend");
        }
      } catch (err) {
        console.error("Error deleting ticket:", err);
        // Fallback
        setTickets(tickets.filter(t => t.id !== id));
        if (selectedTicket?.id === id) setSelectedTicket(null);
      }
    }
  };

  const handleStatusChangeDirect = async (id, newStatus) => {
    try {
      const response = await fetch(`http://localhost:8080/api/support/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: mapStatusToBackend(newStatus) })
      });
      if (response.ok) {
        setTickets(tickets.map(t => t.id === id ? { ...t, status: newStatus } : t));
      } else {
        console.error("Failed to update status on backend");
      }
    } catch (err) {
      console.error("Error updating status:", err);
      // Fallback
      setTickets(tickets.map(t => t.id === id ? { ...t, status: newStatus } : t));
    }
  };

  const openTicketModal = (ticket) => {
    setSelectedTicket(ticket);
    setReplyText(ticket.reply || '');
    setStatusUpdate(ticket.status);
  };

  const handleSaveChanges = async () => {
    if (!selectedTicket) return;
    
    try {
      const response = await fetch(`http://localhost:8080/api/support/${selectedTicket.id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: mapStatusToBackend(statusUpdate) })
      });
      if (response.ok) {
        setTickets(tickets.map(t => {
          if (t.id === selectedTicket.id) {
            return {
              ...t,
              status: statusUpdate,
              reply: replyText
            };
          }
          return t;
        }));
      } else {
        console.error("Failed to update status on backend");
      }
    } catch (err) {
      console.error("Error updating status:", err);
      // Fallback
      setTickets(tickets.map(t => {
        if (t.id === selectedTicket.id) {
          return {
            ...t,
            status: statusUpdate,
            reply: replyText
          };
        }
        return t;
      }));
    }
    
    setSelectedTicket(null);
  };

  const getStatusColorClass = (status) => {
    switch (status) {
      case 'Pending': return 'status-pending'; // Yellow
      case 'In Progress': return 'status-inprogress'; // Orange
      case 'Resolved': return 'status-resolved'; // Green
      case 'Closed': return 'status-closed'; // Gray
      default: return '';
    }
  };

  return (
    <div className="page-wrapper flex" style={{ padding: 0, paddingTop: '80px' }}>
      {/* Sidebar Area */}
      <div style={{ width: '250px', flexShrink: 0, position: 'sticky', top: '80px', height: 'calc(100vh - 80px)' }}>
        {/* We use activeTab 'support' which we will add to Sidebar */}
        <Sidebar activeTab="support" setActiveTab={() => {}} />
      </div>
      
      {/* Main Content */}
      <div className="dashboard-content support-desk-content" style={{ flex: 1, padding: '3rem', overflowY: 'auto', minHeight: 'calc(100vh - 80px)' }}>
        <div className="support-header">
          <h1 className="admin-title">Support Desk</h1>
          <p className="admin-subtitle">Manage user issues, refunds, and inquiries.</p>
        </div>

        {/* 1. Statistics Cards */}
        <div className="grid grid-cols-5 gap-4 mb-8">
          <DashboardStatCard title="Total Tickets" value={totalTickets} icon={<MessageSquare size={24} />} color="#3b82f6" />
          <DashboardStatCard title="Pending" value={pendingTickets} icon={<AlertCircle size={24} />} color="#eab308" />
          <DashboardStatCard title="In Progress" value={inProgressTickets} icon={<MessageSquare size={24} />} color="#f97316" />
          <DashboardStatCard title="Resolved" value={resolvedTickets} icon={<CheckCircle size={24} />} color="#22c55e" />
          <DashboardStatCard title="Closed" value={closedTickets} icon={<XCircle size={24} />} color="#6b7280" />
        </div>

        {/* 2. Search & Filter */}
        <div className="support-controls glass-panel mb-8 flex items-center gap-4 p-4">
          <div className="search-box flex-1 flex items-center gap-2 px-3 py-2">
            <Search size={18} className="text-secondary" />
            <input 
              type="text" 
              placeholder="Search by ID, Name or Email..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-none text-white w-full focus:outline-none"
            />
          </div>
          
          <div className="filter-box flex items-center gap-2">
            <Filter size={18} className="text-secondary" />
            <select 
              value={filterCategory} 
              onChange={(e) => setFilterCategory(e.target.value)}
              className="form-control"
              style={{ width: 'auto', minWidth: '160px', padding: '0.5rem 1rem' }}
            >
              <option value="All">All Categories</option>
              <option value="Payment Failed">Payment Failed</option>
              <option value="Wrong Seat Booked">Wrong Seat Booked</option>
              <option value="Ticket Not Received">Ticket Not Received</option>
              <option value="Refund Request">Refund Request</option>
              <option value="Login Issues">Login Issues</option>
            </select>

            <select 
              value={filterStatus} 
              onChange={(e) => setFilterStatus(e.target.value)}
              className="form-control"
              style={{ width: 'auto', minWidth: '140px', padding: '0.5rem 1rem' }}
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Closed">Closed</option>
            </select>
          </div>
        </div>

        {/* 3. Ticket Management Table */}
        <div className="admin-table-container glass-panel">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Ticket ID</th>
                <th>User Details</th>
                <th>Category</th>
                <th>Subject</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTickets.map(ticket => (
                <tr key={ticket.id} className="ticket-row">
                  <td className="font-semibold text-primary">{ticket.id}</td>
                  <td>
                    <div className="flex flex-col">
                      <span className="font-semibold">{ticket.userName}</span>
                      <span className="text-xs text-secondary">{ticket.email}</span>
                      {ticket.bookingId !== '-' && <span className="text-xs text-primary">Booking: {ticket.bookingId}</span>}
                    </div>
                  </td>
                  <td>{ticket.category}</td>
                  <td className="max-w-xs truncate" title={ticket.subject}>{ticket.subject}</td>
                  <td>
                    <span className={`support-status-pill ${getStatusColorClass(ticket.status)}`}>
                      {ticket.status}
                    </span>
                  </td>
                  <td className="text-sm text-secondary">{ticket.createdDate}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <button 
                        className="btn-icon text-primary hover-bg"
                        onClick={() => openTicketModal(ticket)}
                        title="View Details"
                      >
                        <Eye size={18} />
                      </button>
                      <button 
                        className="btn-icon text-danger hover-bg-danger"
                        onClick={() => handleDeleteTicket(ticket.id)}
                        title="Delete Ticket"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredTickets.length === 0 && (
                <tr>
                  <td colSpan="7" className="text-center py-8 text-secondary">
                    No tickets found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ticket Details Modal */}
      {selectedTicket && (
        <div className="support-modal-overlay">
          <div className="support-modal glass-panel">
            <div className="modal-header flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold flex items-center gap-2">
                Ticket Details <span className="text-primary text-sm font-normal">#{selectedTicket.id}</span>
              </h2>
              <button className="btn-close" onClick={() => setSelectedTicket(null)}>
                <XCircle size={24} />
              </button>
            </div>
            
            <div className="modal-content-grid grid grid-cols-2 gap-6 mb-6">
              <div className="info-block glass-panel p-4 rounded-xl">
                <h3 className="text-sm text-secondary uppercase tracking-wider mb-2">User Information</h3>
                <p className="font-semibold">{selectedTicket.userName}</p>
                <p className="text-sm text-secondary">{selectedTicket.email}</p>
                <p className="text-sm mt-2"><span className="text-secondary">Booking ID:</span> <span className="text-primary">{selectedTicket.bookingId}</span></p>
                <p className="text-sm"><span className="text-secondary">Date:</span> {selectedTicket.createdDate}</p>
              </div>

              <div className="info-block glass-panel p-4 rounded-xl">
                <h3 className="text-sm text-secondary uppercase tracking-wider mb-2">Issue Context</h3>
                <p className="text-sm"><span className="text-secondary">Category:</span> {selectedTicket.category}</p>
                <p className="font-semibold mt-2">{selectedTicket.subject}</p>
                <div className="status-selector mt-4">
                  <label className="text-sm text-secondary block mb-1">Update Status:</label>
                  <select 
                    value={statusUpdate} 
                    onChange={(e) => setStatusUpdate(e.target.value)}
                    className="form-control"
                    style={{ padding: '0.5rem' }}
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="issue-description glass-panel p-4 rounded-xl mb-6">
              <h3 className="text-sm text-secondary uppercase tracking-wider mb-2">Description</h3>
              <p className="text-md leading-relaxed">{selectedTicket.description}</p>
              {/* Dummy screenshot attachment */}
              <div className="attachment mt-4 p-2 bg-dark rounded border border-gray-800 flex items-center gap-2 text-sm text-primary w-max cursor-pointer hover:bg-gray-800 transition-colors">
                <Eye size={14} /> View Attached Screenshot
              </div>
            </div>

            <div className="admin-reply">
              <h3 className="text-sm text-secondary uppercase tracking-wider mb-2">Admin Reply</h3>
              <textarea 
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                className="form-control w-full p-3 h-32 resize-none"
                placeholder="Type your reply to the user here..."
              ></textarea>
            </div>

            <div className="modal-actions mt-6 flex justify-end gap-4">
              <button className="btn-outline" onClick={() => setSelectedTicket(null)}>Cancel</button>
              <button className="btn-primary flex items-center gap-2" onClick={handleSaveChanges}>
                <Send size={18} /> Save Changes & Reply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminSupportDesk;
