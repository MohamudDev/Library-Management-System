import { useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import AuthContext from '../context/AuthContext';
import { FaBook, FaCalendarAlt, FaHistory, FaExclamationTriangle } from 'react-icons/fa';

const MyBooks = () => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMyBooks = async () => {
            try {
                const { data } = await api.get('/transactions/myloans');
                setTransactions(data);
            } catch (error) {
                console.error("Failed to fetch my books", error);
            } finally {
                setLoading(false);
            }
        };

        fetchMyBooks();
    }, []);

    if (loading) return <div>Loading...</div>;

    const myCollection = transactions.filter(t => t.status === 'Purchased' || t.status === 'Pending');
    const history = transactions.filter(t => t.status === 'Purchased' || t.status === 'Rejected' || t.status === 'Returned');

    return (
        <div>
            <h1 className="page-title">My Bookshelf</h1>

            <section style={{ marginBottom: '3rem' }}>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                    <FaBook style={{ color: 'var(--primary)' }} /> My Collection
                </h2>

                {myCollection.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)' }}>You have no books in your collection.</p>
                ) : (
                    <div className="grid-auto">
                        {myCollection.map(loan => (
                            <div key={loan._id} className="card" style={{ borderLeft: `4px solid ${loan.status === 'Pending' ? 'var(--warning)' : 'var(--success)'}` }}>
                                <div style={{ display: 'flex', gap: '1rem' }}>
                                    {loan.book.image && (
                                        <div style={{ width: '60px', height: '90px', flexShrink: 0 }}>
                                            <img src={loan.book.image.startsWith('http') ? loan.book.image : `http://localhost:5000${loan.book.image}`} alt="cover" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '4px' }} />
                                        </div>
                                    )}
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                            <span className={`badge ${loan.status === 'Purchased' ? 'badge-success' : loan.status === 'Pending' ? 'badge-warning' : 'badge-success'}`}>
                                                {loan.status}
                                            </span>
                                            {loan.fineAmount > 0 && (
                                                <span className="badge badge-error" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                                    <FaExclamationTriangle /> Fine: ${loan.fineAmount}
                                                </span>
                                            )}
                                        </div>
                                        <h3 style={{ margin: '0 0 0.5rem 0' }}>{loan.book.title}</h3>
                                        <p style={{ margin: 0, color: 'var(--text-muted)' }}>{loan.book.author}</p>

                                        {loan.status !== 'Purchased' && (
                                            <div style={{ marginTop: '1rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                                                    <FaCalendarAlt /> Due: {new Date(loan.dueDate).toLocaleDateString()}
                                                </div>
                                            </div>
                                        )}
                                        {loan.status === 'Purchased' && (
                                            <div style={{ marginTop: '1rem', fontSize: '0.8rem', color: 'var(--success)' }}>
                                                Owned Forever
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            <section>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                    <FaHistory style={{ color: 'var(--secondary)' }} /> Bought History
                </h2>

                {history.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)' }}>No history found.</p>
                ) : (
                    <table className="card" style={{ width: '100%' }}>
                        <thead>
                            <tr>
                                <th>Book Title</th>
                                <th>Date</th>
                                <th>Status</th>
                                <th>Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            {history.map(loan => (
                                <tr key={loan._id}>
                                    <td>{loan.book?.title}</td>
                                    <td>{new Date(loan.issueDate).toLocaleDateString()}</td>
                                    <td>
                                        <span className={`badge ${loan.status === 'Purchased' ? 'badge-success' :
                                            loan.status === 'Rejected' ? 'badge-error' : 'badge-warning'
                                            }`}>
                                            {loan.status}
                                        </span>
                                    </td>
                                    <td>
                                        <span style={{
                                            color: loan.status === 'Rejected' ? 'var(--text-muted)' : 'var(--success)',
                                            fontWeight: 'bold'
                                        }}>
                                            ${loan.status === 'Rejected' ? '0' : (loan.amountPaid || 0)}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </section>
        </div>
    );
};

export default MyBooks;
