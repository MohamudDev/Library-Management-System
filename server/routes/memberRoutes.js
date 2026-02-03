const express = require('express');
const router = express.Router();
const { getMembers, deleteMember, updateMember } = require('../controllers/memberController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/').get(protect, admin, getMembers);
router.route('/:id').delete(protect, admin, deleteMember).put(protect, admin, updateMember);

module.exports = router;
