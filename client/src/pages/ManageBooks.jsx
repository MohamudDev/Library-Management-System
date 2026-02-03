import { useState, useEffect } from 'react';
import api from '../api/axios';
import { FaTrash, FaEdit, FaPlus, FaUpload } from 'react-icons/fa';

const ManageBooks = () => {
    const [books, setBooks] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingBook, setEditingBook] = useState(null);
    const [formData, setFormData] = useState({
        title: '', author: '', isbn: '', category: '', totalCopies: 1, shelfLocation: '', image: '', price: 0
    });
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        fetchBooks();
    }, []);

    const fetchBooks = async () => {
        try {
            const { data } = await api.get('/books');
            setBooks(data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this book?')) return;
        try {
            await api.delete(`/books/${id}`);
            fetchBooks();
        } catch (error) {
            alert(error.response?.data?.message || 'Error deleting book');
        }
    };

    const handleEdit = (book) => {
        setEditingBook(book);
        setFormData({
            title: book.title,
            author: book.author,
            isbn: book.isbn,
            category: book.category,
            totalCopies: book.totalCopies,
            shelfLocation: book.shelfLocation,
            image: book.image || '',
            price: book.price || 0
        });
        setIsModalOpen(true);
    };

    const handleAdd = () => {
        setEditingBook(null);
        setFormData({ title: '', author: '', isbn: '', category: '', totalCopies: 1, shelfLocation: '', image: '', price: 0 });
        setIsModalOpen(true);
    };

    const uploadFileHandler = async (e) => {
        const file = e.target.files[0];
        const formData = new FormData();
        formData.append('image', file);
        setUploading(true);

        try {
            const config = {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            };

            const { data } = await api.post('/upload', formData, config);

            setFormData((prev) => ({ ...prev, image: data }));
            setUploading(false);
        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || 'Error uploading image. Make sure it is a valid JPG, PNG, or WEBP.');
            setUploading(false);
        }
        e.target.value = ''; // Reset input so same file can be selected again
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingBook) {
                await api.put(`/books/${editingBook._id}`, formData);
            } else {
                await api.post('/books', formData);
            }
            setIsModalOpen(false);
            fetchBooks();
        } catch (error) {
            alert(error.response?.data?.message || 'Error saving book');
        }
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 className="page-title">Manage Books</h1>
                <button className="btn btn-primary" onClick={handleAdd}>
                    <FaPlus /> Add New Book
                </button>
            </div>

            <div className="card">
                <table>
                    <thead>
                        <tr>
                            <th>Image</th>
                            <th>Title</th>
                            <th>Price</th>
                            <th>Category</th>
                            <th>Copies</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {books.map(book => (
                            <tr key={book._id}>
                                <td>
                                    {book.image ? (
                                        <img src={`http://localhost:5000${book.image}`} alt={book.title} style={{ width: '50px', height: '75px', objectFit: 'cover', borderRadius: '4px' }} />
                                    ) : (
                                        <div style={{ width: '50px', height: '75px', background: '#334155', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>📖</div>
                                    )}
                                </td>
                                <td>{book.title}</td>
                                <td>${book.price || 0}</td>
                                <td>{book.category}</td>
                                <td>{book.availableCopies} / {book.totalCopies}</td>
                                <td>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button className="btn btn-secondary" style={{ padding: '0.5rem' }} onClick={() => handleEdit(book)}>
                                            <FaEdit />
                                        </button>
                                        <button className="btn btn-danger" style={{ padding: '0.5rem' }} onClick={() => handleDelete(book._id)}>
                                            <FaTrash />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
                }}>
                    <div className="card" style={{ width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
                        <h2 style={{ marginTop: 0 }}>{editingBook ? 'Edit Book' : 'Add Book'}</h2>
                        <form onSubmit={handleSubmit}>
                            {/* Image Upload */}
                            <div className="input-group">
                                <label className="label">Book Cover Image</label>
                                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                    <input
                                        type="text"
                                        className="input"
                                        placeholder="Enter Image URL"
                                        value={formData.image}
                                        onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                                    />
                                    <span>OR</span>
                                    <label className="btn btn-secondary" style={{ cursor: 'pointer', whiteSpace: 'nowrap' }}>
                                        <FaUpload /> Upload
                                        <input type="file" style={{ display: 'none' }} onChange={uploadFileHandler} />
                                    </label>
                                </div>
                                {uploading && <div style={{ color: 'var(--accent)', marginTop: '0.5rem' }}>Uploading...</div>}
                                {formData.image && (
                                    <div style={{ marginTop: '1rem' }}>
                                        <img src={formData.image.startsWith('http') ? formData.image : `http://localhost:5000${formData.image}`} alt="Preview" style={{ height: '100px', borderRadius: 'var(--radius)' }} />
                                    </div>
                                )}
                            </div>

                            <div className="input-group">
                                <label className="label">Title</label>
                                <input className="input" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} required />
                            </div>
                            <div className="input-group">
                                <label className="label">Author</label>
                                <input className="input" value={formData.author} onChange={e => setFormData({ ...formData, author: e.target.value })} required />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="input-group">
                                    <label className="label">ISBN</label>
                                    <input className="input" value={formData.isbn} onChange={e => setFormData({ ...formData, isbn: e.target.value })} required />
                                </div>
                                <div className="input-group">
                                    <label className="label">Category</label>
                                    <input className="input" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} required />
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="input-group">
                                    <label className="label">Total Copies</label>
                                    <input type="number" className="input" value={formData.totalCopies} onChange={e => setFormData({ ...formData, totalCopies: Number(e.target.value) })} required min="1" />
                                </div>
                                <div className="input-group">
                                    <label className="label">Price ($)</label>
                                    <input type="number" className="input" value={formData.price} onChange={e => setFormData({ ...formData, price: Number(e.target.value) })} required min="0" />
                                </div>
                            </div>

                            <div className="input-group">
                                <label className="label">Shelf</label>
                                <input className="input" value={formData.shelfLocation} onChange={e => setFormData({ ...formData, shelfLocation: e.target.value })} required />
                            </div>

                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save</button>
                                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setIsModalOpen(false)}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManageBooks;
