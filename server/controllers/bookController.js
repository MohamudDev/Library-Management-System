const Book = require('../models/Book');
const Transaction = require('../models/Transaction');
const Joi = require('joi');

const getBooks = async (req, res) => {
    try {
        const keyword = req.query.keyword ? {
            $or: [
                { title: { $regex: req.query.keyword, $options: 'i' } },
                { author: { $regex: req.query.keyword, $options: 'i' } },
                { category: { $regex: req.query.keyword, $options: 'i' } },
            ]
        } : {};

        const books = await Book.find({ ...keyword });
        res.json(books);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getBookById = async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);
        if (book) {
            res.json(book);
        } else {
            res.status(404).json({ message: 'Book not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const addBook = async (req, res) => {
    const schema = Joi.object({
        title: Joi.string().required(),
        author: Joi.string().required(),
        isbn: Joi.string().required(),
        category: Joi.string().required(),
        totalCopies: Joi.number().min(1).required(),
        shelfLocation: Joi.string().required(),
        price: Joi.number().min(0).default(0),
        image: Joi.string().allow('', null),
    });

    const { error } = schema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    const { title, author, isbn, category, totalCopies, shelfLocation, image, price } = req.body;

    try {
        const bookExists = await Book.findOne({ isbn });
        if (bookExists) return res.status(400).json({ message: 'Book with this ISBN already exists' });

        const book = new Book({
            title,
            author,
            isbn,
            category,
            totalCopies,
            availableCopies: totalCopies,
            shelfLocation,
            image,
            price: price || 0
        });

        const createdBook = await book.save();
        res.status(201).json(createdBook);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateBook = async (req, res) => {
    const { title, author, isbn, category, totalCopies, shelfLocation, image, price } = req.body;

    try {
        const book = await Book.findById(req.params.id);

        if (book) {
            book.title = title || book.title;
            book.author = author || book.author;
            book.isbn = isbn || book.isbn;
            book.category = category || book.category;
            book.shelfLocation = shelfLocation || book.shelfLocation;
            book.image = image || book.image;
            book.price = price !== undefined ? price : book.price;

            if (totalCopies !== undefined) {
                const diff = totalCopies - book.totalCopies;
                book.totalCopies = totalCopies;
                book.availableCopies += diff;
            }

            const updatedBook = await book.save();
            res.json(updatedBook);
        } else {
            res.status(404).json({ message: 'Book not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const deleteBook = async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);

        if (book) {
            // Check if any active transaction exists for this book
            const activeTransaction = await Transaction.findOne({
                book: book._id,
                status: 'Issued'
            });

            if (activeTransaction) {
                return res.status(400).json({ message: 'Cannot delete book. Copies are currently issued.' });
            }

            await book.deleteOne();
            res.json({ message: 'Book removed' });
        } else {
            res.status(404).json({ message: 'Book not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getBooks, getBookById, addBook, updateBook, deleteBook };
