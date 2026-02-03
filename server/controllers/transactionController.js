const Transaction = require('../models/Transaction');
const Book = require('../models/Book');
const User = require('../models/User');

const issueBook = async (req, res) => {
    // Admin issuing directly to any user
    const { userId, bookId, dueDate } = req.body;

    try {
        const book = await Book.findById(bookId);
        const user = await User.findById(userId);

        if (!book || !user) {
            return res.status(404).json({ message: 'Book or User not found' });
        }

        if (book.availableCopies < 1) {
            return res.status(400).json({ message: 'Book not available' });
        }

        const activeLoans = await Transaction.countDocuments({ user: userId, status: { $in: ['Issued', 'Pending'] } });
        if (activeLoans >= 5) {
            return res.status(400).json({ message: 'User has reached borrowing limit (5 books)' });
        }

        const transaction = await Transaction.create({
            user: userId,
            book: bookId,
            dueDate,
            status: 'Issued'
        });

        book.availableCopies -= 1;
        await book.save();

        res.status(201).json(transaction);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const requestBook = async (req, res) => {
    // Member requesting for themselves
    const { bookId } = req.body;
    const userId = req.user._id;

    try {
        const book = await Book.findById(bookId);

        if (!book) {
            return res.status(404).json({ message: 'Book not found' });
        }

        if (book.availableCopies < 1) {
            return res.status(400).json({ message: 'Book not available to reserve' });
        }

        const activeLoans = await Transaction.countDocuments({ user: userId, status: { $in: ['Issued', 'Pending'] } });
        if (activeLoans >= 5) {
            return res.status(400).json({ message: 'You have reached purchase limit (5 books)' });
        }

        const transaction = await Transaction.create({
            user: userId,
            book: bookId,
            dueDate: null,
            amountPaid: book.price || 0,
            status: 'Pending'
        });

        book.availableCopies -= 1;
        await book.save();

        res.status(201).json(transaction);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const approveBook = async (req, res) => {
    try {
        const transaction = await Transaction.findById(req.params.id);
        if (!transaction) {
            return res.status(404).json({ message: 'Transaction not found' });
        }

        if (transaction.status !== 'Pending') {
            return res.status(400).json({ message: 'Transaction is not pending' });
        }

        transaction.status = 'Purchased';
        transaction.issueDate = Date.now();
        transaction.dueDate = null;

        // Ensure amountPaid is set if it was missing
        if (!transaction.amountPaid || transaction.amountPaid === 0) {
            const book = await Book.findById(transaction.book);
            if (book) {
                transaction.amountPaid = book.price || 0;
            }
        }

        await transaction.save();
        res.json(transaction);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const rejectBook = async (req, res) => {
    try {
        const transaction = await Transaction.findById(req.params.id);
        if (!transaction) {
            return res.status(404).json({ message: 'Transaction not found' });
        }

        if (transaction.status !== 'Pending') {
            return res.status(400).json({ message: 'Transaction is not pending' });
        }

        transaction.status = 'Rejected';
        transaction.amountPaid = 0;
        await transaction.save();

        // Increment book copies back
        const book = await Book.findById(transaction.book);
        if (book) {
            book.availableCopies += 1;
            await book.save();
        }

        res.json({ message: 'Request rejected' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const returnBook = async (req, res) => {
    try {
        const transaction = await Transaction.findById(req.params.id).populate('book');
        if (!transaction) {
            return res.status(404).json({ message: 'Transaction not found' });
        }

        if (transaction.status === 'Returned') {
            return res.status(400).json({ message: 'Book already returned' });
        }

        transaction.returnDate = Date.now();
        transaction.status = 'Returned';

        // Calculate fine
        const dueDate = new Date(transaction.dueDate);
        const returnDate = new Date(transaction.returnDate);

        if (returnDate > dueDate) {
            const diffTime = Math.abs(returnDate - dueDate);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            transaction.fineAmount = diffDays * 1; // $1 per day fine
        }

        await transaction.save();

        const book = await Book.findById(transaction.book._id);
        book.availableCopies += 1;
        await book.save();

        res.json(transaction);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getTransactions = async (req, res) => {
    try {
        const transactions = await Transaction.find().populate('user', 'name email').populate('book', 'title');
        res.json(transactions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getMyTransactions = async (req, res) => {
    try {
        const transactions = await Transaction.find({ user: req.user._id }).populate('book', 'title author image');
        res.json(transactions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { issueBook, requestBook, approveBook, rejectBook, returnBook, getTransactions, getMyTransactions };
