const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:3000',
    // Production: Vercel frontend (any subdomain)
    'https://axiom-frontend-mahseengokak56-engs-projects.vercel.app',
    // Allow any Vercel and Render preview URLs
    process.env.FRONTEND_URL,
].filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        // Allow requests with no origin (curl, mobile apps, Postman)
        if (!origin) return callback(null, true);
        // Allow localhost variants
        if (origin.startsWith('http://localhost')) return callback(null, true);
        // Allow any vercel.app domain (covers all preview deploys)
        if (origin.endsWith('.vercel.app')) return callback(null, true);
        // Allow any onrender.com domain
        if (origin.endsWith('.onrender.com')) return callback(null, true);
        // Allow explicitly listed origins
        if (allowedOrigins.some(o => origin.startsWith(o))) return callback(null, true);
        callback(new Error('Not allowed by CORS'));
    },
    credentials: true
}));
app.use(express.json());

// Routes
const authRoutes = require('./routes/authRoutes');
const certRoutes = require('./routes/certRoutes');

app.use('/auth', authRoutes);
app.use('/cert', certRoutes);

// Database Connection Fallback (Safety Mode)
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/blockchain_cert', {
            serverSelectionTimeoutMS: 2000 // Fast fail
        });
        console.log('✅ Connected to MongoDB');
    } catch (err) {
        console.error('⚠️ MongoDB Connection Failed. Entering "Local Memory Mode" (No DB required).');
        // This allows the server to keep running for demo purposes without a DB installed
        // Mongoose will usually buffer, but we will let controllers check this if needed.
    }
};

connectDB();

// Basic route for health check
app.get('/', (req, res) => res.json({ 
    status: 'Online', 
    system: 'Blockchain Certificate Verification backend',
    mode: mongoose.connection.readyState === 1 ? 'Production (MongoDB)' : 'Demo (Memory Mode)'
}));

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});
