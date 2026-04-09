const User = require('../models/User');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const mongoose = require('mongoose');

const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '../../demo_users.json');

const getMockUsers = () => {
    const defaultAdmin = {
        _id: 'admin_initial',
        name: 'System Admin',
        email: 'admin@Axiom.com',
        password: crypto.createHash('sha256').update('admin123').digest('hex'),
        role: 'admin'
    };

    const defaultStudent = {
        _id: 'student_initial',
        name: 'G Mary Grace',
        email: 'student@Axiom.com',
        password: crypto.createHash('sha256').update('student123').digest('hex'),
        role: 'student'
    };

    if (!fs.existsSync(DB_PATH)) {
        fs.writeFileSync(DB_PATH, JSON.stringify([defaultAdmin, defaultStudent], null, 2));
        return [defaultAdmin, defaultStudent];
    }
    try {
        const data = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
        // Ensure admin and student are always there
        let modified = false;
        if (!data.find(u => u.email === defaultAdmin.email)) {
            data.push(defaultAdmin);
            modified = true;
        }
        if (!data.find(u => u.email === defaultStudent.email)) {
            data.push(defaultStudent);
            modified = true;
        }
        if (modified) {
            fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
        }
        return data;
    } catch (e) {
        return [defaultAdmin];
    }
};

const saveMockUser = (user) => {
    const users = getMockUsers();
    users.push(user);
    fs.writeFileSync(DB_PATH, JSON.stringify(users, null, 2));
};

const register = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        const hashedPassword = crypto.createHash('sha256').update(password).digest('hex');

        // Check if DB is disconnected
        if (mongoose.connection.readyState !== 1) {
            const users = getMockUsers();
            if (users.find(u => u.email === email)) return res.status(400).json({ error: 'User already exists' });
            
            const user = { _id: 'mock_' + Date.now(), name, email, password: hashedPassword, role: role || 'student' };
            saveMockUser(user);
            return res.status(201).json({ message: 'User registered successfully (Persistent Mock Mode)' });
        }

        // Standard Mongoose logic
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
            user = getMockUsers().find(u => u.email === email && u.password === hashedPassword);
        } else {
            user = await User.findOne({ email });
            if (user && user.password !== hashedPassword) user = null;
        }

        if (!user) return res.status(401).json({ error: 'Invalid credentials' });

        // Generate JWT
        const token = jwt.sign(
            { id: user._id, email: user.email, role: user.role },
            process.env.JWT_SECRET || 'fallback_secret_key',
            { expiresIn: '24h' }
        );

        res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { register, login };
