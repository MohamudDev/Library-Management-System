const User = require('../models/User');
const Transaction = require('../models/Transaction');

const getMembers = async (req, res) => {
    try {
        const members = await User.find({ role: 'member' });
        res.json(members);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const deleteMember = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (user) {
            // Check active loans
            const activeLoans = await Transaction.countDocuments({ user: user._id, status: 'Issued' });
            if (activeLoans > 0) {
                return res.status(400).json({ message: 'Cannot delete member with active loans' });
            }

            await user.deleteOne();
            res.json({ message: 'Member removed' });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateMember = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (user) {
            user.name = req.body.name || user.name;
            user.email = req.body.email || user.email;
            user.status = req.body.status || user.status;
            // Admins can create librarian/admins

            const updatedUser = await user.save();
            res.json({
                _id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                role: updatedUser.role,
                status: updatedUser.status
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getMembers, deleteMember, updateMember };
