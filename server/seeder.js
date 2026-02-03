const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');
const Book = require('./models/Book');
const Transaction = require('./models/Transaction');

dotenv.config();

connectDB();

const seedData = async () => {
    try {
        // Clear existing data
        await Transaction.deleteMany();
        await Book.deleteMany();
        await User.deleteMany();
        console.log('Data Cleared...');

        // Create Users (using create to trigger pre-save hashing)
        await User.create({
            name: 'Super Admin',
            email: 'admin@gmail.com',
            password: 'password123',
            role: 'superadmin',
            membershipId: 'ADMIN001'
        });

        await User.create({
            name: 'Librarian Jane',
            email: 'librarian@library.com',
            password: 'password123',
            role: 'librarian',
            membershipId: 'LIB001'
        });

        await User.create({
            name: 'John Member',
            email: 'member@library.com',
            password: 'password123',
            role: 'member',
            membershipId: 'MEM001'
        });

        console.log('Users Imported...');

        // Create Books
        const books = [
            {
                title: 'The Great Gatsby',
                author: 'F. Scott Fitzgerald',
                isbn: '9780743273565',
                category: 'Fiction',
                totalCopies: 5,
                availableCopies: 5,
                shelfLocation: 'A1'
            },
            {
                title: 'Clean Code',
                author: 'Robert C. Martin',
                isbn: '9780132350884',
                category: 'Technology',
                totalCopies: 3,
                availableCopies: 3,
                shelfLocation: 'B2'
            },
            {
                title: 'To Kill a Mockingbird',
                author: 'Harper Lee',
                isbn: '9780061120084',
                category: 'Fiction',
                totalCopies: 4,
                availableCopies: 4,
                shelfLocation: 'A2'
            },
            {
                title: 'Introduction to Algorithms',
                author: 'Thomas H. Cormen',
                isbn: '9780262033848',
                category: 'Education',
                totalCopies: 2,
                availableCopies: 2,
                shelfLocation: 'C1'
            },
            {
                title: 'The Design of Everyday Things',
                author: 'Don Norman',
                isbn: '9780465050659',
                category: 'Design',
                totalCopies: 3,
                availableCopies: 3,
                shelfLocation: 'D1'
            }
        ];

        await Book.insertMany(books);
        console.log('Books Imported...');

        console.log('Success! Database Populated.');
        process.exit();
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

seedData();
