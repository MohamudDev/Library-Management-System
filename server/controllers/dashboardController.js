const Transaction = require('../models/Transaction');
const Book = require('../models/Book');
const User = require('../models/User');

const getDashboardStats = async (req, res) => {
    try {
        const totalBooks = await Book.countDocuments();
        const totalMembers = await User.countDocuments({ role: 'member', status: 'Active' });
        const issuedBooks = await Transaction.countDocuments({ status: 'Issued' });

        // Calculate Total Revenue (Only Approved Purchases + All Fines)
        const revenueTransactions = await Transaction.find({
            $or: [
                { fineAmount: { $gt: 0 } },
                { status: 'Purchased', amountPaid: { $gt: 0 } }
            ]
        });
        const totalFines = revenueTransactions.reduce((acc, trans) => acc + (trans.fineAmount || 0) + (trans.amountPaid || 0), 0);

        const totalPurchased = await Transaction.countDocuments({ status: 'Purchased' });

        // Chart 1: Most Popular Book Categories
        // We need to look at transactions to see which books are borrowed most, then group by category.
        // OR simply count categories in inventory if that's what is meant. 
        // But "Popular" implies usage. Let's try to aggregate transactions lookup book.
        // This might be complex for simple mongo, let's do simple category usage or Book category distribution.
        // Let's do Book Category Distribution for simplicity or try a comprehensive aggregation.
        // Aggregation: Transaction -> lookup Book -> group by category.
        const categoryStats = await Transaction.aggregate([
            {
                $lookup: {
                    from: 'books',
                    localField: 'book',
                    foreignField: '_id',
                    as: 'bookDetails'
                }
            },
            { $unwind: '$bookDetails' },
            {
                $group: {
                    _id: '$bookDetails.category',
                    count: { $sum: 1 }
                }
            }
        ]);

        // Chart 2: Books Issued per Month (Last 6 months maybe)
        const issuedPerMonth = await Transaction.aggregate([
            {
                $group: {
                    _id: { $month: '$issueDate' },
                    count: { $sum: 1 }
                }
            },
            { $sort: { '_id': 1 } }
        ]);


        res.json({
            totalBooks,
            totalMembers,
            issuedBooks,
            totalPurchased,
            totalFines,
            categoryStats,
            issuedPerMonth
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getDashboardStats };
