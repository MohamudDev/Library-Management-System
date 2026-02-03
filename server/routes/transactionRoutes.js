const express = require('express');
const router = express.Router();
const { issueBook, requestBook, returnBook, approveBook, rejectBook, getTransactions, getMyTransactions } = require('../controllers/transactionController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/').get(protect, admin, getTransactions).post(protect, admin, issueBook);
router.route('/request').post(protect, requestBook);
router.route('/:id/approve').put(protect, admin, approveBook);
router.route('/:id/reject').put(protect, admin, rejectBook);
router.route('/myloans').get(protect, getMyTransactions);
router.route('/:id/return').put(protect, admin, returnBook);

module.exports = router;
