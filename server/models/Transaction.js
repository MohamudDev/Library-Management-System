const mongoose = require('mongoose');

const transactionSchema = mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
    issueDate: { type: Date, default: Date.now },
    dueDate: { type: Date },
    returnDate: { type: Date },
    fineAmount: { type: Number, default: 0 },
    amountPaid: { type: Number, default: 0 },
    status: {
        type: String,
        enum: ['Pending', 'Issued', 'Returned', 'Purchased', 'Rejected'],
        default: 'Pending'
    },
}, { timestamps: true });

module.exports = mongoose.model('Transaction', transactionSchema);
