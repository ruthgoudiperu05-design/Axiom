/**
 * In-Memory Store for Demo/Production Mode (when MongoDB is not connected)
 * Data is pre-seeded with demo data and persists for the lifetime of the server process.
 * This is intentional for demo deployments without a database.
 */

const crypto = require('crypto');

const hashPassword = (pw) => crypto.createHash('sha256').update(pw).digest('hex');

const fs = require('fs');
const path = require('path');

// --- Pre-seeded Demo Users ---
let users = [];
try {
  const usersPath = path.join(__dirname, '../../demo_users.json');
  users = JSON.parse(fs.readFileSync(usersPath, 'utf8'));
} catch (e) {
  console.log('Could not load demo_users.json:', e.message);
}

// --- Pre-seeded Demo Certificates ---
let certificates = [];
try {
  const certsPath = path.join(__dirname, '../../demo_certificates.json');
  certificates = JSON.parse(fs.readFileSync(certsPath, 'utf8'));
} catch (e) {
  console.log('Could not load demo_certificates.json:', e.message);
}

// --- User Store Methods ---
const UserStore = {
  findAll: () => users,
  findByEmail: (email) => users.find(u => u.email === email),
  findById: (id) => users.find(u => u._id === id),
  create: (userData) => {
    const user = { _id: 'user_' + Date.now(), ...userData };
    users.push(user);
    return user;
  },
  exists: (email) => !!users.find(u => u.email === email)
};

// --- Certificate Store Methods ---
const CertStore = {
  findAll: () => certificates,
  findById: (id) => certificates.find(c => c._id === id),
  findByHash: (hash) => certificates.find(c => c.hash === hash),
  findByStudent: (id) => {
    const normalized = id.trim().toLowerCase();
    return certificates.filter(c =>
      (c.studentId && c.studentId.toLowerCase() === normalized) ||
      (c.studentName && c.studentName.toLowerCase() === normalized)
    );
  },
  findByIdOrName: (id) => {
    const normalized = id.trim().toLowerCase();
    return certificates.find(c =>
      c._id === id ||
      (c.studentId && c.studentId.toLowerCase() === normalized) ||
      (c.studentName && c.studentName.toLowerCase() === normalized)
    );
  },
  create: (certData) => {
    const cert = { _id: 'cert_' + Date.now(), issuedAt: new Date().toISOString(), ...certData };
    certificates.push(cert);
    return cert;
  }
};

module.exports = { UserStore, CertStore };
