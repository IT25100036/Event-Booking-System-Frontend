import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { 
    Headset, CreditCard, Ticket, Mail, 
    Phone, MessageSquare, ChevronDown, Upload, 
    AlertCircle, CheckCircle, Search, LogIn,
    MapPin, X
} from 'lucide-react';
import './SupportDesk.css';

const SupportDesk = () => {
    const { user } = useAuth();
    const [activeFaq, setActiveFaq] = useState(null);
    const [formSubmitted, setFormSubmitted] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [screenshotFile, setScreenshotFile] = useState(null);
    
    // Modal & Toast states
    const [viewingTicket, setViewingTicket] = useState(null);
    const [editingTicket, setEditingTicket] = useState(null);
    const [editScreenshotFile, setEditScreenshotFile] = useState(null);
    const [deletingTicketId, setDeletingTicketId] = useState(null);
    const [toastMessage, setToastMessage] = useState(null);

    const [recentTickets, setRecentTickets] = useState([]);

    const fetchTickets = async () => {
        if (!user || !user.email) return;
        try {
            const response = await fetch(`http://localhost:8080/api/support/recent`);
            if (response.ok) {
                const data = await response.json();
                setRecentTickets(data);
            } else {
                setRecentTickets([]);
            }
        } catch (err) {
            console.warn("Backend unavailable for fetching tickets", err);
        }
    };

    useEffect(() => {
        if (user) {
            fetchTickets();
        }
    }, [user]);

    // Categories that allow screenshot / receipt uploads
    const UPLOAD_CATEGORIES = ['Payment Failed', 'Refund Request'];
    const showUpload = selectedCategory && UPLOAD_CATEGORIES.includes(selectedCategory.title);

    const categories = [
        { id: 'payment', icon: <CreditCard size={32} />, title: 'Payment Failed', desc: 'Issues with transactions or card processing.' },
        { id: 'seat', icon: <MapPin size={32} />, title: 'Wrong Seat Booked', desc: 'Accidentally selected the wrong seat or row.' },
        { id: 'ticket', icon: <Ticket size={32} />, title: 'Ticket Not Received', desc: 'Digital ticket not delivered to email after payment.' },
        { id: 'refund', icon: <CheckCircle size={32} />, title: 'Refund Request', desc: 'Request a refund for cancelled or missed events.' },
        { id: 'login', icon: <LogIn size={32} />, title: 'Login Issues', desc: 'Problems accessing your account or password reset.' }
    ];

    const getCategoryFields = () => {
        switch(selectedCategory?.title) {
            case 'Payment Failed':
                return (
                    <>
                        <div className="form-group">
                            <label>Transaction ID</label>
                            <input name="transactionId" type="text" placeholder="TXN123456789" required />
                        </div>
                        <div className="form-group">
                            <label>Bank Name</label>
                            <input name="bankName" type="text" placeholder="e.g. Chase, HNB" required />
                        </div>
                    </>
                );
            case 'Wrong Seat Booked':
                return (
                    <>
                        <div className="form-group">
                            <label>Current Seat Number</label>
                            <input name="currentSeat" type="text" placeholder="e.g. A-12" required />
                        </div>
                        <div className="form-group">
                            <label>Preferred Seat</label>
                            <input name="preferredSeat" type="text" placeholder="e.g. B-05" required />
                        </div>
                    </>
                );
            case 'Ticket Not Received':
                return (
                    <>
                        <div className="form-group full-width">
                            <label>Booking ID</label>
                            <input name="bookingId" type="text" placeholder="e.g. BK-1234" required />
                        </div>
                    </>
                );
            case 'Refund Request':
                return (
                    <>
                        <div className="form-group full-width">
                            <label>Reason for Refund</label>
                            <select name="refundReason" required>
                                <option value="">Select Reason</option>
                                <option value="Event Cancelled">Event Cancelled</option>
                                <option value="Duplicate Charge">Duplicate Charge</option>
                                <option value="Personal Reasons">Personal Reasons</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                    </>
                );
            case 'Login Issues':
                return (
                    <>
                        <div className="form-group full-width">
                            <label>Account Email / Username</label>
                            <input name="accountEmailOrUsername" type="text" placeholder="john.doe@email.com" required />
                        </div>
                    </>
                );
            default:
                return null;
        }
    };

    const faqs = [
        { q: "How long does it take to get a refund?", a: "Refunds typically take 5-7 business days to reflect in your account once approved." },
        { q: "Can I change my seat after booking?", a: "Seat changes are possible up to 24 hours before the event, subject to availability and a small processing fee." },
        { q: "Where can I find my booking ID?", a: "Your booking ID is listed in the confirmation email and under the 'History' section in your profile." },
        { q: "What should I do if my payment was deducted but ticket not issued?", a: "Please wait 15 minutes. If no ticket arrives, create a support ticket with your transaction ID." }
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();

        const ticketId  = (user?.userID || user?.id || 'TKT') + '_' + Date.now();
        const category = selectedCategory.title;
        const fullName = e.target.querySelector('[name="fullName"]')?.value || '';
        const email = e.target.querySelector('[name="email"]')?.value || '';
        const transactionId = e.target.querySelector('[name="transactionId"]')?.value || '';
        const bankName = e.target.querySelector('[name="bankName"]')?.value || '';
        const currentSeat = e.target.querySelector('[name="currentSeat"]')?.value || '';
        const preferredSeat = e.target.querySelector('[name="preferredSeat"]')?.value || '';
        const bookingId = e.target.querySelector('[name="bookingId"]')?.value || '';
        const refundReason = e.target.querySelector('[name="refundReason"]')?.value || '';
        const accountEmailOrUsername = e.target.querySelector('[name="accountEmailOrUsername"]')?.value || '';
        const subject = e.target.querySelector('[name="subject"]')?.value || '';
        const description = e.target.querySelector('[name="description"]')?.value || '';
        const status = 'PENDING';
        const createdDate = new Date().toISOString().split('T')[0];

        try {
            const formData = new FormData();
            formData.append('ticketId', ticketId);
            formData.append('category', category);
            formData.append('fullName', fullName);
            formData.append('email', email);
            formData.append('transactionId', transactionId);
            formData.append('bankName', bankName);
            formData.append('currentSeat', currentSeat);
            formData.append('preferredSeat', preferredSeat);
            formData.append('bookingId', bookingId);
            formData.append('refundReason', refundReason);
            formData.append('accountEmailOrUsername', accountEmailOrUsername);
            formData.append('subject', subject);
            formData.append('description', description);
            formData.append('status', status);
            formData.append('createdDate', createdDate);

            if (showUpload && screenshotFile) {
                formData.append('screenshot', screenshotFile);
            }

            await fetch('http://localhost:8080/api/support/create', {
                method: 'POST',
                body: formData
            });

        } catch (err) {
            console.warn('Backend unavailable, local submit simulation only', err);
        }

        setScreenshotFile(null);
        setFormSubmitted(true);
        setToastMessage("Support ticket submitted successfully");
        
        const newTicket = {
            ticketId,
            status,
            category
        };
        setRecentTickets(prev => [newTicket, ...prev]);

        setTimeout(() => {
            setFormSubmitted(false);
            setSelectedCategory(null);
            setToastMessage(null);
        }, 3000);
    };

    const handleView = async (ticketId) => {
        try {
            const res = await fetch(`http://localhost:8080/api/support/${ticketId}`);
            if (res.ok) {
                const data = await res.json();
                setViewingTicket(data);
            }
        } catch (err) {
            console.error("Error fetching ticket view details", err);
        }
    };

    const handleEdit = async (ticketId) => {
        try {
            const res = await fetch(`http://localhost:8080/api/support/${ticketId}`);
            if (res.ok) {
                const data = await res.json();
                setEditingTicket(data);
                setEditScreenshotFile(null);
            }
        } catch (err) {
            console.error("Error fetching ticket edit details", err);
        }
    };

    const handleUpdateTicket = async (e) => {
        e.preventDefault();
        if (!editingTicket) return;

        const id = editingTicket.ticketId;
        
        const updatedCategory = editingTicket.category;
        const updatedFullName = e.target.querySelector('[name="editFullName"]')?.value || editingTicket.fullName;
        const updatedTxn = e.target.querySelector('[name="editTransactionId"]')?.value || '';
        const updatedBank = e.target.querySelector('[name="editBankName"]')?.value || '';
        const updatedCurrentSeat = e.target.querySelector('[name="editCurrentSeat"]')?.value || '';
        const updatedPreferredSeat = e.target.querySelector('[name="editPreferredSeat"]')?.value || '';
        const updatedBookingId = e.target.querySelector('[name="editBookingId"]')?.value || '';
        const updatedRefundReason = e.target.querySelector('[name="editRefundReason"]')?.value || '';
        const updatedAccountEmail = e.target.querySelector('[name="editAccountEmail"]')?.value || '';
        const updatedSubject = e.target.querySelector('[name="editSubject"]')?.value || editingTicket.subject;
        const updatedDesc = e.target.querySelector('[name="editDescription"]')?.value || editingTicket.description;

        // Instant UI refresh
        setRecentTickets(prev => prev.map(t => {
            if (t.ticketId === id) {
                return { ...t, subject: updatedSubject, description: updatedDesc };
            }
            return t;
        }));
        
        setEditingTicket(null);
        setToastMessage("Ticket updated successfully");
        setTimeout(() => setToastMessage(null), 3000);

        try {
            const formData = new FormData();
            formData.append('fullName', updatedFullName);
            formData.append('subject', updatedSubject);
            formData.append('description', updatedDesc);

            // Category specific updates
            if (updatedCategory === 'Payment Failed') {
                formData.append('transactionId', updatedTxn);
                formData.append('bankName', updatedBank);
            } else if (updatedCategory === 'Wrong Seat Booked') {
                formData.append('currentSeat', updatedCurrentSeat);
                formData.append('preferredSeat', updatedPreferredSeat);
            } else if (updatedCategory === 'Ticket Not Received') {
                formData.append('bookingId', updatedBookingId);
            } else if (updatedCategory === 'Refund Request') {
                formData.append('refundReason', updatedRefundReason);
            } else if (updatedCategory === 'Login Issues') {
                formData.append('accountEmailOrUsername', updatedAccountEmail);
            }

            if (editScreenshotFile && (updatedCategory === 'Payment Failed' || updatedCategory === 'Refund Request')) {
                formData.append('screenshot', editScreenshotFile);
            }

            await fetch(`http://localhost:8080/api/support/update/${id}`, {
                method: 'PUT',
                body: formData
            });
            fetchTickets();
        } catch (err) {
            console.error("Error updating ticket", err);
        }
    };

    const confirmDelete = async () => {
        if (!deletingTicketId) return;
        const id = deletingTicketId;
        setDeletingTicketId(null);
        
        setRecentTickets(prev => prev.filter(t => t.ticketId !== id));
        setToastMessage("Ticket deleted successfully");
        setTimeout(() => setToastMessage(null), 3000);

        try {
            await fetch(`http://localhost:8080/api/support/delete/${id}`, { method: 'DELETE' });
            fetchTickets();
        } catch (err) {
            console.error("Error deleting ticket", err);
        }
    };

    const getStatusClass = (status) => {
        switch((status || '').toLowerCase()) {
            case 'pending': return 'status-pending';
            case 'in progress': return 'status-in-progress';
            case 'resolved': return 'status-resolved';
            case 'closed': return 'status-closed';
            default: return '';
        }
    };

    return (
        <div className="support-desk-container">
            {/* Hero Section */}
            <section className="support-hero">
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="support-hero-content liquid-glass"
                >
                    <h1>Customer Support Center</h1>
                    <p>We're here to help you with any issues regarding your bookings, payments, or account. Our team is available 24/7.</p>
                </motion.div>
            </section>

            {/* Quick Support Categories */}
            <AnimatePresence mode="wait">
                {!selectedCategory ? (
                    <motion.section 
                        key="categories"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="support-categories"
                    >
                        {categories.map((cat, index) => (
                            <motion.div 
                                key={index}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: index * 0.1 }}
                                className="category-card"
                                onClick={() => setSelectedCategory(cat)}
                            >
                                <div className="category-icon">{cat.icon}</div>
                                <h3>{cat.title}</h3>
                                <p>{cat.desc}</p>
                            </motion.div>
                        ))}
                    </motion.section>
                ) : (
                    <motion.div 
                        key="form-ui"
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -50 }}
                        className="support-main-content"
                    >
                        {/* Dynamic Support Form */}
                        <section className="ticket-form-section">
                            <div className="form-header">
                                <button className="view-btn back-btn" onClick={() => {
                                    setSelectedCategory(null);
                                    setScreenshotFile(null);
                                }}>
                                    &larr; Back to Categories
                                </button>
                                <h2>{selectedCategory.title} Support</h2>
                            </div>
                            
                            <form onSubmit={handleSubmit} className="form-grid">
                                <div className="form-group">
                                    <label>Full Name</label>
                                    <input name="fullName" type="text" placeholder="John Doe" defaultValue={user?.name || ''} required />
                                </div>
                                <div className="form-group">
                                    <label>Email Address</label>
                                    <input name="email" type="email" placeholder="john@example.com" defaultValue={user?.email || ''} readOnly />
                                </div>

                                {/* Tailored Fields for Specific Category */}
                                {getCategoryFields()}

                                <div className="form-group full-width">
                                    <label>Subject</label>
                                    <input name="subject" type="text" defaultValue={`${selectedCategory.title}: Issue Description`} required />
                                </div>
                                <div className="form-group full-width">
                                    <label>Detailed Description</label>
                                    <textarea name="description" rows="4" placeholder="Please provide more details about your issue..." required></textarea>
                                </div>

                                {/* Conditional upload section */}
                                {showUpload && (
                                    <div className="form-group full-width">
                                        <label>Upload Screenshot / Receipt</label>
                                        <div className="file-upload-wrapper">
                                            <Upload size={24} className="category-icon" />
                                            <p>
                                                {screenshotFile
                                                    ? <span style={{ color: 'var(--success-color)' }}>✓ {screenshotFile.name}</span>
                                                    : 'Click or drag evidence here'}
                                            </p>
                                            <input
                                                type="file"
                                                accept="image/*,application/pdf"
                                                onChange={(e) => setScreenshotFile(e.target.files[0] || null)}
                                            />
                                        </div>
                                        <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.4rem' }}>
                                            Accepted: JPG, PNG, PDF · Max 5 MB
                                        </p>
                                    </div>
                                )}

                                <div className="full-width">
                                    <button type="submit" className="submit-btn" disabled={formSubmitted}>
                                        {formSubmitted ? 'Ticket Submitted Successfully!' : 'Submit Support Ticket'}
                                    </button>
                                </div>
                            </form>
                        </section>

                        {/* Recent Tickets List */}
                        <section className="tickets-list-section condition-info">
                            <h2>Important Information</h2>
                            <div className="info-box">
                                <AlertCircle size={24} className="category-icon" />
                                <p>For <strong>{selectedCategory.title}</strong>, our team usually responds within 2-4 hours.</p>
                            </div>
                            <div className="tickets-container">
                                <h3>Your Recent Tickets</h3>
                                {recentTickets.map((ticket, index) => (
                                    <div key={index} className="ticket-item">
                                        <div className="ticket-info">
                                            <h4>{ticket.ticketId}</h4>
                                            <div className="ticket-meta">
                                                {ticket.category && <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{ticket.category}</span>}
                                                <span className={`status-badge ${getStatusClass(ticket.status)}`}>{ticket.status}</span>
                                            </div>
                                        </div>
                                        <div className="ticket-actions-group">
                                            <button className="view-btn" onClick={() => handleView(ticket.ticketId)}>View</button>
                                            <button className="edit-btn" onClick={() => handleEdit(ticket.ticketId)}>Edit</button>
                                            <button className="delete-btn" onClick={() => setDeletingTicketId(ticket.ticketId)}>Delete</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* View Ticket Modal */}
            {viewingTicket && (
                <div className="support-modal-overlay" onClick={() => setViewingTicket(null)}>
                    <div className="support-modal-card" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Ticket Details <span style={{ color: 'var(--support-accent)', fontSize: '1.1rem' }}>#{viewingTicket.ticketId}</span></h2>
                            <button className="close-modal-btn" onClick={() => setViewingTicket(null)}>
                                <X size={24} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="modal-detail-row">
                                <label>User Details</label>
                                <p>{viewingTicket.fullName} ({viewingTicket.email})</p>
                            </div>
                            <div className="modal-detail-row">
                                <label>Category & Subject</label>
                                <p><strong>[{viewingTicket.category}]</strong> {viewingTicket.subject}</p>
                            </div>
                            
                            {/* Dynamic Category Fields */}
                            {viewingTicket.transactionId && viewingTicket.transactionId !== '' && (
                                <div className="modal-detail-row"><label>Transaction ID</label><p>{viewingTicket.transactionId}</p></div>
                            )}
                            {viewingTicket.bankName && viewingTicket.bankName !== '' && (
                                <div className="modal-detail-row"><label>Bank Name</label><p>{viewingTicket.bankName}</p></div>
                            )}
                            {viewingTicket.currentSeat && viewingTicket.currentSeat !== '' && (
                                <div className="modal-detail-row"><label>Current Seat</label><p>{viewingTicket.currentSeat}</p></div>
                            )}
                            {viewingTicket.preferredSeat && viewingTicket.preferredSeat !== '' && (
                                <div className="modal-detail-row"><label>Preferred Seat</label><p>{viewingTicket.preferredSeat}</p></div>
                            )}
                            {viewingTicket.bookingId && viewingTicket.bookingId !== '' && (
                                <div className="modal-detail-row"><label>Booking ID</label><p>{viewingTicket.bookingId}</p></div>
                            )}
                            {viewingTicket.refundReason && viewingTicket.refundReason !== '' && (
                                <div className="modal-detail-row"><label>Refund Reason</label><p>{viewingTicket.refundReason}</p></div>
                            )}
                            {viewingTicket.accountEmailOrUsername && viewingTicket.accountEmailOrUsername !== '' && (
                                <div className="modal-detail-row"><label>Account Username/Email</label><p>{viewingTicket.accountEmailOrUsername}</p></div>
                            )}

                            <div className="modal-detail-row">
                                <label>Description</label>
                                <p>{viewingTicket.description}</p>
                            </div>
                            
                            {viewingTicket.screenshotPath && viewingTicket.screenshotPath.trim() !== '' && (
                                <div className="modal-detail-row">
                                    <label>Uploaded Screenshot</label>
                                    <img src={`http://localhost:8080/${viewingTicket.screenshotPath}`} alt="Screenshot" className="modal-screenshot-preview" onError={(e) => { e.target.style.display = 'none'; }} />
                                </div>
                            )}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                <div className="modal-detail-row">
                                    <label>Status</label>
                                    <p><span className={`status-badge ${getStatusClass(viewingTicket.status)}`}>{viewingTicket.status}</span></p>
                                </div>
                                <div className="modal-detail-row">
                                    <label>Submitted Date</label>
                                    <p>{viewingTicket.createdDate}</p>
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="cancel-btn" onClick={() => setViewingTicket(null)}>Close</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Ticket Modal */}
            {editingTicket && (
                <div className="support-modal-overlay" onClick={() => setEditingTicket(null)}>
                    <div className="support-modal-card" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Edit Ticket <span style={{ color: 'var(--support-accent)', fontSize: '1.1rem' }}>#{editingTicket.ticketId}</span></h2>
                            <button className="close-modal-btn" onClick={() => setEditingTicket(null)}>
                                <X size={24} />
                            </button>
                        </div>
                        <form onSubmit={handleUpdateTicket} className="modal-body">
                            
                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label>Full Name</label>
                                <input name="editFullName" type="text" defaultValue={editingTicket.fullName} required />
                            </div>

                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label>Subject</label>
                                <input name="editSubject" type="text" defaultValue={editingTicket.subject} required />
                            </div>
                            
                            {/* Dynamic Edit Fields */}
                            {editingTicket.category === 'Payment Failed' && (
                                <>
                                    <div className="form-group" style={{ marginBottom: 0 }}>
                                        <label>Transaction ID</label>
                                        <input name="editTransactionId" type="text" defaultValue={editingTicket.transactionId} required />
                                    </div>
                                    <div className="form-group" style={{ marginBottom: 0 }}>
                                        <label>Bank Name</label>
                                        <input name="editBankName" type="text" defaultValue={editingTicket.bankName} required />
                                    </div>
                                </>
                            )}
                            {editingTicket.category === 'Wrong Seat Booked' && (
                                <>
                                    <div className="form-group" style={{ marginBottom: 0 }}>
                                        <label>Current Seat Number</label>
                                        <input name="editCurrentSeat" type="text" defaultValue={editingTicket.currentSeat} required />
                                    </div>
                                    <div className="form-group" style={{ marginBottom: 0 }}>
                                        <label>Preferred Seat</label>
                                        <input name="editPreferredSeat" type="text" defaultValue={editingTicket.preferredSeat} required />
                                    </div>
                                </>
                            )}
                            {editingTicket.category === 'Ticket Not Received' && (
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label>Booking ID</label>
                                    <input name="editBookingId" type="text" defaultValue={editingTicket.bookingId} required />
                                </div>
                            )}
                            {editingTicket.category === 'Refund Request' && (
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label>Reason for Refund</label>
                                    <select name="editRefundReason" defaultValue={editingTicket.refundReason} required>
                                        <option value="Event Cancelled">Event Cancelled</option>
                                        <option value="Duplicate Charge">Duplicate Charge</option>
                                        <option value="Personal Reasons">Personal Reasons</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                            )}
                            {editingTicket.category === 'Login Issues' && (
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label>Account Email / Username</label>
                                    <input name="editAccountEmail" type="text" defaultValue={editingTicket.accountEmailOrUsername} required />
                                </div>
                            )}

                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label>Description</label>
                                <textarea name="editDescription" rows="3" defaultValue={editingTicket.description} required></textarea>
                            </div>
                            
                            {(editingTicket.category === 'Payment Failed' || editingTicket.category === 'Refund Request') && (
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label>Upload New Screenshot (Optional)</label>
                                    <div className="file-upload-wrapper" style={{ padding: '15px' }}>
                                        <Upload size={20} className="category-icon" style={{ marginBottom: '5px' }} />
                                        <p style={{ margin: 0, fontSize: '0.9rem' }}>
                                            {editScreenshotFile ? <span style={{ color: 'var(--success-color)' }}>✓ {editScreenshotFile.name}</span> : 'Click to replace screenshot'}
                                        </p>
                                        <input type="file" accept="image/*,application/pdf" onChange={e => setEditScreenshotFile(e.target.files[0] || null)} />
                                    </div>
                                </div>
                            )}
                            
                            <div className="modal-footer" style={{ marginTop: '15px' }}>
                                <button type="button" className="cancel-btn" onClick={() => setEditingTicket(null)}>Cancel</button>
                                <button type="submit" className="submit-btn" style={{ width: 'auto', margin: 0, padding: '12px 24px' }}>Update Ticket</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Popup */}
            {deletingTicketId && (
                <div className="support-modal-overlay" onClick={() => setDeletingTicketId(null)}>
                    <div className="support-modal-card" style={{ maxWidth: '450px', textAlign: 'center', padding: '40px 30px' }} onClick={e => e.stopPropagation()}>
                        <AlertCircle size={60} style={{ color: '#dc3545', margin: '0 auto 20px' }} />
                        <h3 style={{ fontSize: '1.4rem', marginBottom: '15px', color: 'white' }}>Are you sure you want to delete this ticket?</h3>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '15px', marginTop: '25px' }}>
                            <button className="cancel-btn" onClick={() => setDeletingTicketId(null)}>Cancel</button>
                            <button className="delete-confirm-btn" onClick={confirmDelete}>Delete</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Success Toast */}
            {toastMessage && (
                <div className="support-toast">
                    <CheckCircle size={24} style={{ color: '#22c55e' }} />
                    <span>{toastMessage}</span>
                </div>
            )}
        </div>
    );
};

export default SupportDesk;
