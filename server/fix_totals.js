const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const Transaction = require('./models/Transaction');
const Book = require('./models/Book');

dotenv.config();

connectDB();

const fixTransactions = async () => {
    try {
        const transactions = await Transaction.find({ status: 'Purchased', amountPaid: 0 }).populate('book');
        console.log(`Found ${transactions.length} transactions to fix...`);

        for (const trans of transactions) {
            if (trans.book && trans.book.price) {
                trans.amountPaid = trans.book.price;
                await trans.save();
                console.log(`Updated transaction ${trans._id} with price ${trans.book.price}`);
            }
        }

        console.log('Finished fixing transactions.');
        process.exit();
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

fixTransactions();
