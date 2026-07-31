/**
 * In-Memory Store for Demo/Production Mode (when MongoDB is not connected)
 * Data is pre-seeded with demo data and persists for the lifetime of the server process.
 * This is intentional for demo deployments without a database.
 */

const crypto = require('crypto');

const hashPassword = (pw) => crypto.createHash('sha256').update(pw).digest('hex');

// --- Pre-seeded Demo Users ---
const users = [
  {
    _id: 'admin_001',
    name: 'System Admin',
    email: 'admin@axiom.com',
    password: hashPassword('admin123'),
    role: 'admin'
  },
  {
    _id: 'student_001',
    name: 'G Mary Grace',
    email: 'student@axiom.com',
    password: hashPassword('student123'),
    role: 'student'
  }
];

// --- Pre-seeded Demo Certificates ---
const certificates = [
  {
    _id: 'cert_demo_001',
    studentName: 'G Mary Grace',
    studentId: 'student_001',
    course: 'Blockchain Technology',
    hash: 'demo_hash_abc123',
    ipfsCID: 'Qm_demo_ipfs_hash_001',
    txHash: '0x7892abcdemo001',
    issuedBy: 'admin_001',
    issuedAt: new Date('2024-01-15').toISOString()
  },
  {
    _id: 'cert_demo_002',
    studentName: 'John Doe',
    studentId: 'student_002',
    course: 'Web Development',
    hash: 'demo_hash_xyz456',
    ipfsCID: 'Qm_demo_ipfs_hash_002',
    txHash: '0x7892abcdemo002',
    issuedBy: 'admin_001',
    issuedAt: new Date('2024-02-20').toISOString()
  }
];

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
