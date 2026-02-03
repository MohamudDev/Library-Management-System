const User = require('../models/User');
const jwt = require('jsonwebtoken');
const Joi = require('joi');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// Register User (Member mainly, Admin can create others)
const registerUser = async (req, res) => {
    const schema = Joi.object({
        name: Joi.string().required(),
        email: Joi.string().email().required(),
        password: Joi.string().min(6).required(),
        role: Joi.string().valid('member', 'librarian', 'superadmin'),
        membershipId: Joi.string(),
        phone: Joi.string()
    });

    const { error } = schema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    const { name, email, password, role, membershipId, phone } = req.body;

    const userExists = await User.findOne({ email });

    if (userExists) {
        return res.status(400).json({ message: 'User already exists' });
    }

    // Generate random membership ID if not provided
    const validMembershipId = membershipId || 'MEM' + Math.floor(1000 + Math.random() * 9000);

    const user = await User.create({
        name,
        email,
        password,
        role: role || 'member',
        membershipId: validMembershipId,
        phone
    });

    if (user) {
        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id),
        });
    } else {
        res.status(400).json({ message: 'Invalid user data' });
    }
};

const loginUser = async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
        if (user.status === 'Banned') {
            return res.status(403).json({ message: 'Your account has been banned. Contact admin.' });
        }
        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id),
        });
    } else {
        res.status(401).json({ message: 'Invalid email or password' });
    }
};

const getMe = async (req, res) => {
    const user = await User.findById(req.user._id);

    if (user) {
        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            membershipId: user.membershipId,
            phone: user.phone
        });
    } else {
        res.status(404).json({ message: 'User not found' });
    }
}

module.exports = { registerUser, loginUser, getMe };
