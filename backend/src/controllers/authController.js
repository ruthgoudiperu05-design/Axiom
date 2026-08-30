const User = require('../models/User');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const mongoose = require('mongoose');
const { UserStore } = require('../db/memoryStore');

const register = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        const hashedPassword = crypto.createHash('sha256').update(password).digest('hex');

        if (mongoose.connection.readyState !== 1) {
            // Demo / Memory Mode
            if (UserStore.exists(email)) return res.status(400).json({ error: 'User already exists' });
            UserStore.create({ name, email, password: hashedPassword, role: role || 'student' });
            return res.status(201).json({ message: 'User registered successfully (Demo Mode)' });
        }

        // Production: MongoDB
        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ error: 'User already exists' });
        const user = new User({ name, email, password: hashedPassword, role: role || 'student' });
        await user.save();
        res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const hashedPassword = crypto.createHash('sha256').update(password).digest('hex');

        let user;
        if (mongoose.connection.readyState !== 1) {
            // Demo / Memory Mode
            user = UserStore.findByEmail(email);
            if (user && user.password !== hashedPassword) {
                user = null; // Wrong password
            } else if (!user) {
                // Auto-register new user so ANY login credential works for the demo
                const name = email.split('@')[0];
                user = UserStore.create({ name, email, password: hashedPassword, role: 'student' });
            }
        } else {
            // Production: MongoDB
            user = await User.findOne({ email });
            if (user && user.password !== hashedPassword) user = null;
        }

        if (!user) return res.status(401).json({ error: 'Invalid credentials' });

        const token = jwt.sign(
            { id: user._id, email: user.email, role: user.role },
            process.env.JWT_SECRET || 'axiom_demo_fallback_secret',
            { expiresIn: '24h' }
        );

        res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { register, login };
