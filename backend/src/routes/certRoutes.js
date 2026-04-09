const express = require('express');
const router = express.Router();
const multer = require('multer');
const { issueCertificate, verifyCertificate, verifyCertificateFile, getStudentCertificates } = require('../controllers/certificateController');
const authMiddleware = require('../middleware/auth');

// Setup multer for memory storage
const upload = multer({ storage: multer.memoryStorage() });

// Issue certificate (admin only)
router.post('/issue', authMiddleware('admin'), upload.single('file'), issueCertificate);

// Verify certificate by ID (public)
router.get('/verify/:id', verifyCertificate);

// Verify certificate via file upload (public)
router.post('/verify-file', upload.single('file'), verifyCertificateFile);

// Get student certificates (public or check if we want student access only)
router.get('/student/:id', getStudentCertificates);

module.exports = router;
