const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const Transaction = require('./models/Transaction');
const Book = require('./models/Book');

dotenv.config();

connectDB();

const fixTransactions = async () => {
    try {
        // Find ALL transactions that are Purchased but have 0 amountPaid
        const transactions = await Transaction.find({
            status: 'Purchased',
            $or: [{ amountPaid: 0 }, { amountPaid: { $exists: false } }]
        }).populate('book');

        console.log(`Checking ${transactions.length} potentially missing payments...`);

        let count = 0;
        for (const trans of transactions) {
            if (trans.book && trans.book.price) {
                trans.amountPaid = trans.book.price;
                await trans.save();
                console.log(`Updated transaction ${trans._id} (${trans.book.title}) with price ${trans.book.price}`);
                count++;
            }
        }

        console.log(`Successfully updated ${count} transactions.`);
        process.exit();
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

fixTransactions();
