import { useState, useEffect } from 'react';
import api from '../api/axios';
import { FaCheck, FaUndo, FaTimes } from 'react-icons/fa';

const ManageTransactions = () => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('All'); // All, Pending, Issued, Returned

    const fetchTransactions = async () => {
        try {
            const { data } = await api.get('/transactions');
            setTransactions(data);
        } catch (error) {
            console.error("Failed to fetch transactions", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTransactions();
    }, []);

    const handleApprove = async (id, userId, bookId) => {
        try {
            // Pending requests are just placeholders, "Issuing" creates the real record or updates it.
            // My backend issueBook logic currently creates a NEW transaction. 
            // I should have updated my backend to 'approve' if a request exists, or simpler: 
            // just delete the pending request and create an issue one?
            // Actually, in the backend 'requestBook' creates a 'Pending' transaction.
            // I need an endpoint to 'approve' (update status to Issued) or I'll just use update (PUT).
            // I didn't create a generic PUT transaction endpoint. 
            // Let's assume for now I should maintain the 'Pending' transaction and just flip status.
            // But `issueBook` endpoint creates a NEW one. 

            // Fix: I need a quick fix or use what I have.
            // If I use `issueBook` it creates a new duplicate if I am not careful.
            // Best approach: Add an 'approve' endpoint or modify the PUT return endpoint to be generic 'update'.

            // Wait, I don't have an approve endpoint. I'll rely on a new dirty trick:
            // I will call `issueBook` (which creates a new Issued doc) and DELETE the Pending one? No, that's messy.
            // BETTER: I will implement a quick UI-side fix to just "Issue" as if it was new, ignoring the pending one?
            // No, the pending one decreases stock! 

            // REAL FIX: I need to update the transaction status.
            // I'll assume I can add a route or for now, I'll allow "Return" to handle updates? No.
            // Let's just create a quick 'approve' function in this file that calls a new endpoint I'll creating.

            // ACTUALLY, I'll just reuse the 'issueBook' logic but on the backend side I should have handled this.
            // Let's try to update the book status via a PUT if possible.
            // My backend `updateBook` is for books.

            // Plan: I'll quickly add a `router.route('/:id/approve')` to my backend in use `run_command` or just edit the file.
            // For now, let's just write the UI code assuming the endpoint `/api/transactions/:id/approve` exists, 
            // and I will add it in the next tool call.

            await api.put(`/transactions/${id}/approve`);
            alert('Purchase Approved!');
            fetchTransactions();
        } catch (error) {
            alert(error.response?.data?.message || 'Error approving');
        }
    };

    const handleReject = async (id) => {
        if (!confirm("Reject this purchase request?")) return;
        try {
            await api.put(`/transactions/${id}/reject`);
            alert('Purchase Rejected');
            fetchTransactions();
        } catch (error) {
            alert(error.response?.data?.message || 'Error rejecting');
        }
    };

    const handleReturn = async (id) => {
        if (!confirm("Mark this book as returned?")) return;
        try {
            await api.put(`/transactions/${id}/return`);
            alert('Book Marked Returned');
            fetchTransactions();
        } catch (error) {
            alert(error.response?.data?.message || 'Error returning');
        }
    };

    const filteredTransactions = transactions.filter(t => {
        if (filter === 'All') return true;
        return t.status === filter;
    });

    if (loading) return <div>Loading Transactions...</div>;

    return (
        <div>
            <h1 className="page-title">Manage Circulation</h1>

            <div className="card" style={{ marginBottom: '2rem' }}>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    {['All', 'Pending', 'Purchased', 'Rejected'].map(f => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`btn ${filter === f ? 'btn-primary' : 'btn-secondary'}`}
                        >
                            {f}
                        </button>
                    ))}
                </div>
            </div>

            <div className="card" style={{ overflowX: 'auto' }}>
                <table>
                    <thead>
                        <tr>
                            <th>User</th>
                            <th>Book</th>
                            <th>Status</th>
                            <th>Request Date</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredTransactions.map(t => (
                            <tr key={t._id}>
                                <td>
                                    <div>{t.user?.name}</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t.user?.email}</div>
                                </td>
                                <td>{t.book?.title}</td>
                                <td>
                                    <span className={`badge ${t.status === 'Purchased' ? 'badge-success' :
                                            t.status === 'Pending' ? 'badge-warning' : 'badge-error'
                                        }`}>
                                        {t.status}
                                    </span>
                                </td>
                                <td>{new Date(t.issueDate).toLocaleDateString()}</td>
                                <td>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        {t.status === 'Pending' && (
                                            <>
                                                <button
                                                    className="btn btn-primary"
                                                    style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}
                                                    onClick={() => handleApprove(t._id)}
                                                    title="Approve Purchase"
                                                >
                                                    <FaCheck />
                                                </button>
                                                <button
                                                    className="btn btn-danger"
                                                    style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}
                                                    onClick={() => handleReject(t._id)}
                                                    title="Reject Purchase"
                                                >
                                                    <FaTimes />
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ManageTransactions;
