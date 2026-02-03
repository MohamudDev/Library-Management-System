import { useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import AuthContext from '../context/AuthContext';
import { FaSearch } from 'react-icons/fa';
import PaymentModal from '../components/PaymentModal';

const BookList = () => {
    const [books, setBooks] = useState([]);
    const [keyword, setKeyword] = useState('');
    const [selectedBook, setSelectedBook] = useState(null);
    const { user } = useContext(AuthContext);

    useEffect(() => {
        fetchBooks();
    }, []);

    const fetchBooks = async (query = '') => {
        try {
            const { data } = await api.get(`/books?keyword=${query}`);
            setBooks(data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        fetchBooks(keyword);
    };

    const initiateBuy = (book) => {
        setSelectedBook(book);
    };

    const handlePaymentSuccess = async () => {
        if (!selectedBook) return;

        try {
            await api.post('/transactions/request', {
                bookId: selectedBook._id,
            });
            alert(`Payment processed! Order placed and awaiting approval.`);
            setSelectedBook(null); // Close modal
            fetchBooks(keyword); // Refresh
        } catch (error) {
            alert(error.response?.data?.message || 'Error occurred during processing');
            setSelectedBook(null);
        }
    };

    return (
        <div>
            <h1 className="page-title">Library Inventory</h1>

            <form onSubmit={handleSearch} style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', maxWidth: '600px' }}>
                <input
                    type="text"
                    className="input"
                    placeholder="Search by title, author, category..."
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                />
                <button type="submit" className="btn btn-primary">
                    <FaSearch /> Search
                </button>
            </form>

            <div className="grid-auto">
                {books.map(book => (
                    <div key={book._id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <div style={{ height: '200px', background: '#334155', borderRadius: 'var(--radius)', marginBottom: '1rem', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                            {book.image ? (
                                <img src={book.image.startsWith('http') ? book.image : `http://localhost:5000${book.image}`} alt={book.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                                <span style={{ fontSize: '3rem' }}>📖</span>
                            )}
                        </div>
                        <h3 style={{ margin: 0, fontSize: '1.25rem' }}>{book.title}</h3>
                        <p style={{ margin: 0, color: 'var(--text-muted)' }}>by {book.author}</p>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginTop: '0.5rem' }}>
                            <span className="badge badge-warning">{book.category}</span>
                            <span style={{ fontWeight: 'bold', color: 'var(--success)' }}>${book.price ? book.price : '0'}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginTop: '0.5rem' }}>
                            <span className={book.availableCopies > 0 ? "badge badge-success" : "badge badge-error"}>
                                {book.availableCopies > 0 ? `${book.availableCopies} Available` : 'Out of Stock'}
                            </span>
                        </div>

                        {(user && user.role === 'member' && book.availableCopies > 0) && (
                            <button
                                onClick={() => initiateBuy(book)}
                                className="btn btn-primary"
                                style={{ marginTop: '1rem' }}
                            >
                                Buy Book
                            </button>
                        )}

                        {(user && (user.role === 'librarian' || user.role === 'superadmin')) && (
                            <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
                                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => window.location.href = '/admin/books'}>
                                    Manage in Admin
                                </button>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {selectedBook && (
                <PaymentModal
                    book={selectedBook}
                    onClose={() => setSelectedBook(null)}
                    onPaymentSuccess={handlePaymentSuccess}
                />
            )}
        </div>
    );
};

export default BookList;
