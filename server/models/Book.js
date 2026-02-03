const mongoose = require('mongoose');

const bookSchema = mongoose.Schema({
    title: { type: String, required: true },
    author: { type: String, required: true },
    isbn: { type: String, required: true, unique: true },
    category: { type: String, required: true },
    totalCopies: { type: Number, required: true, min: 0 },
    availableCopies: { type: Number, required: true, min: 0 },
    shelfLocation: { type: String, required: true },
    image: { type: String },
    price: { type: Number, required: true, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Book', bookSchema);
