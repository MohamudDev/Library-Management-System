const mongoose = require('mongoose');
const User = require('./models/User');
const dotenv = require('dotenv');
dotenv.config();

const fixAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // Check if admin@gmail.com exists
        let admin = await User.findOne({ email: 'admin@gmail.com' });

        if (admin) {
            console.log('Admin found, updating password...');
            admin.password = 'password123';
            await admin.save(); // This will trigger pre-save hashing
            console.log('Admin password updated successfully');
        } else {
            console.log('Admin@gmail.com not found, checking old admin email...');
            admin = await User.findOne({ email: 'admin@library.com' });
            if (admin) {
                console.log('Old admin found, updating email and password...');
                admin.email = 'admin@gmail.com';
                admin.password = 'password123';
                await admin.save();
                console.log('Admin updated successfully');
            } else {
                console.log('No admin found at all, creating new one...');
                await User.create({
                    name: 'Super Admin',
                    email: 'admin@gmail.com',
                    password: 'password123',
                    role: 'superadmin',
                    membershipId: 'ADMIN999'
                });
                console.log('New admin created successfully');
            }
        }
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

fixAdmin();
