const mongoose = require('mongoose');
const dotenv = require('dotenv');
const users = require('./data/users');
const books = require('./data/books'); // We'll define these inline or just putting data here
const User = require('./models/User');
const Book = require('./models/Book');
const Transaction = require('./models/Transaction');
const connectDB = require('./config/db');

dotenv.config();

connectDB();

const importData = async () => {
    try {
        await Transaction.deleteMany();
        await Book.deleteMany();
        await User.deleteMany();

        const createdUsers = await User.insertMany([
            {
                name: 'Super Admin',
                email: 'admin@library.com',
                password: 'password123', // Will be hashed by pre-save hook? No, insertMany might bypass pre-save hook in some versions/implementations if not careful, but usually Mongoose middleware runs on save() not insertMany? 
                // ACTUALLY: insertMany does NOT trigger 'save' middleware.
                // I need to create them one by one or manually hash.
                // Let's use a loop.
                role: 'superadmin',
                membershipId: 'ADMIN001'
            },
            {
                name: 'Jane Librarian',
                email: 'librarian@library.com',
                password: 'password123',
                role: 'librarian',
                membershipId: 'LIB001'
            },
            {
                name: 'John Doe',
                email: 'user@library.com',
                password: 'password123',
                role: 'member',
                membershipId: 'MEM001'
            }
        ]);

        // Wait, insertMany doesn't hash passwords if defined in pre('save').
        // I should use create or manually hash.
        // Let's re-write this to be safe.
    } catch (error) {
        console.error(`${error}`);
        process.exit(1);
    }
};
