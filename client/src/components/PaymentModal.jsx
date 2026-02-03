import { useState } from 'react';
import { FaCreditCard, FaLock, FaTimes } from 'react-icons/fa';

const PaymentModal = ({ book, onClose, onPaymentSuccess }) => {
    const [loading, setLoading] = useState(false);
    const [cardDetails, setCardDetails] = useState({
        number: '',
        expiry: '',
        cvv: '',
        name: ''
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true);
        // Simulate payment processing
        setTimeout(() => {
            setLoading(false);
            onPaymentSuccess();
        }, 2000);
    };

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000
        }}>
            <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '400px', position: 'relative' }}>
                <button
                    onClick={onClose}
                    style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.2rem' }}
                >
                    <FaTimes />
                </button>

                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <div style={{
                        width: '60px', height: '60px',
                        background: 'linear-gradient(135deg, var(--success), #059669)',
                        borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        margin: '0 auto 1rem auto', fontSize: '1.5rem', color: 'white',
                        boxShadow: '0 10px 15px -3px rgba(16, 185, 129, 0.4)'
                    }}>
                        <FaCreditCard />
                    </div>
                    <h2 style={{ fontSize: '1.5rem', margin: 0 }}>Secure Checkout</h2>
                    <p style={{ color: 'var(--text-muted)' }}>Purchasing: <span style={{ color: 'var(--text)' }}>{book.title}</span></p>
                    <div style={{ fontSize: '2rem', fontWeight: 'bold', margin: '1rem 0', color: 'var(--success)' }}>
                        ${book.price ? book.price.toFixed(2) : '0.00'}
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label className="label">Cardholder Name</label>
                        <input
                            type="text" className="input" placeholder="John Doe"
                            required
                            value={cardDetails.name}
                            onChange={(e) => setCardDetails({ ...cardDetails, name: e.target.value })}
                        />
                    </div>
                    <div className="input-group">
                        <label className="label">Card Number</label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type="text" className="input" placeholder="0000 0000 0000 0000"
                                maxLength="19" required
                                value={cardDetails.number}
                                onChange={(e) => setCardDetails({ ...cardDetails, number: e.target.value })}
                            />
                            <FaLock style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="input-group">
                            <label className="label">Expiry Date</label>
                            <input
                                type="text" className="input" placeholder="MM/YY"
                                maxLength="5" required
                                value={cardDetails.expiry}
                                onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })}
                            />
                        </div>
                        <div className="input-group">
                            <label className="label">CVV</label>
                            <input
                                type="text" className="input" placeholder="123"
                                maxLength="3" required
                                value={cardDetails.cvv}
                                onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: '100%', background: 'linear-gradient(135deg, var(--success), #059669)', justifyContent: 'center' }}
                        disabled={loading}
                    >
                        {loading ? 'Processing...' : `Pay $${book.price ? book.price.toFixed(2) : '0.00'}`}
                    </button>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginTop: '1rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                        <FaLock /> Encrypted & Secure Payment
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PaymentModal;
