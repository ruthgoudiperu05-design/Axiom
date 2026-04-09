const Certificate = require('../models/Certificate');
const { pinFileToIPFS } = require('../services/pinata');
const { issueCertificateOnChain, verifyCertificateOnChain } = require('../services/blockchain');
const { detectPotentialDuplicates } = require('../services/aiMatcher');
const crypto = require('crypto');

const mongoose = require('mongoose');

const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '../../demo_certificates.json');

const getMockCertificates = () => {
    if (!fs.existsSync(DB_PATH)) {
        fs.writeFileSync(DB_PATH, JSON.stringify([], null, 2));
        return [];
    }
    try {
        return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    } catch (e) {
        return [];
    }
};

const saveMockCertificate = (cert) => {
    const certs = getMockCertificates();
    certs.push(cert);
    fs.writeFileSync(DB_PATH, JSON.stringify(certs, null, 2));
};

const issueCertificate = async (req, res) => {
    try {
        const { studentName, studentId, course } = req.body;
        const file = req.file;

        if (!file) return res.status(400).json({ error: 'Certificate file is required' });

        // Generate SHA256 hash of the file
        const hash = crypto.createHash('sha256').update(file.buffer).digest('hex');

        // Check if hash already exists (Mock or DB)
        if (mongoose.connection.readyState !== 1) {
            const certs = getMockCertificates();
            const existing = certs.find(c => c.hash === hash);
            if (existing) return res.status(400).json({ error: 'Already issued (Mock Duplicate Hash).' });
        } else {
            const existingCert = await Certificate.findOne({ hash });
            if (existingCert) return res.status(400).json({ error: 'Already issued (Duplicate Hash).' });
        }

        // Upload to IPFS via Pinata
        const ipfsCID = await pinFileToIPFS(file.buffer, file.originalname);

        // Store on Blockchain
        let txHash;
        try {
            txHash = await issueCertificateOnChain(hash);
        } catch (err) {
            return res.status(500).json({ error: 'Blockchain transaction failed: ' + err.message });
        }

        const certData = {
            _id: 'cert_' + Date.now(),
            studentName,
            studentId,
            course,
            hash,
            ipfsCID,
            txHash,
            issuedBy: req.user.id
        };

        if (mongoose.connection.readyState !== 1) {
            saveMockCertificate(certData);
        } else {
            const certificate = new Certificate(certData);
            await certificate.save();
        }

        res.status(201).json({
            message: 'Certificate issued successfully',
            certificateId: certData._id,
            txHash,
            ipfsCID
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const verifyCertificate = async (req, res) => {
    try {
        const { id } = req.params;

        let certificate;
        if (mongoose.connection.readyState !== 1) {
            const certs = getMockCertificates();
            // FORGIVING SEARCH: Match by _id, studentId, or studentName
            certificate = certs.find(c => 
                c._id === id || 
                c.studentId === id || 
                (c.studentName && c.studentName.toLowerCase() === id.toLowerCase())
            );
        } else {
            // Mongoose search - try ID then Name
            certificate = await Certificate.findById(id).catch(() => null);
            if (!certificate) {
                certificate = await Certificate.findOne({ studentName: id });
            }
            if (certificate) {
                await certificate.populate('issuedBy', 'name email');
            }
        }

        if (!certificate) return res.status(404).json({ error: 'Certificate not found.' });

        // Cross-check with Blockchain
        const onChainData = await verifyCertificateOnChain(certificate.hash);
        
        res.json({
            message: 'Certificate verified successfully',
            id: certificate._id,
            isValid: onChainData.isValid,
            blockchainIssuer: onChainData.issuedBy,
            timestamp: onChainData.timestamp,
            details: {
                studentName: certificate.studentName,
                course: certificate.course,
                ipfsLink: `https://gateway.pinata.cloud/ipfs/${certificate.ipfsCID}`,
                txHash: certificate.txHash
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const verifyCertificateFile = async (req, res) => {
    try {
        const file = req.file;
        if (!file) return res.status(400).json({ error: 'Certificate file is required.' });

        const hash = crypto.createHash('sha256').update(file.buffer).digest('hex');

        let certificate;
        if (mongoose.connection.readyState !== 1) {
            const certs = getMockCertificates();
            certificate = certs.find(c => c.hash === hash);
        } else {
            certificate = await Certificate.findOne({ hash });
            if (certificate) {
                await certificate.populate('issuedBy', 'name email');
            }
        }

        if (!certificate) return res.status(404).json({ error: 'Fraudulent Activity Detected. Metadata Fingerprint mismatch.' });

        // Cross-check with Blockchain
        const onChainData = await verifyCertificateOnChain(certificate.hash);
        
        res.json({
            message: 'Certificate verified successfully',
            id: certificate._id,
            isValid: onChainData.isValid,
            blockchainIssuer: onChainData.issuedBy,
            timestamp: onChainData.timestamp,
            details: {
                studentName: certificate.studentName,
                course: certificate.course,
                ipfsLink: `https://gateway.pinata.cloud/ipfs/${certificate.ipfsCID}`,
                txHash: certificate.txHash
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getStudentCertificates = async (req, res) => {
    try {
        const { id } = req.params;
        const normalizedId = id.trim().toLowerCase();
        let certificates;
        
        if (mongoose.connection.readyState !== 1) {
            const certs = getMockCertificates();
            // Match safely by studentId or studentName allowing case-insensitive matching
            certificates = certs.filter(c => 
                (c.studentId && c.studentId.toLowerCase() === normalizedId) || 
                (c.studentName && c.studentName.toLowerCase() === normalizedId)
            );
        } else {
            // Check both studentId and studentName in Mongoose
            certificates = await Certificate.find({ 
                $or: [
                    { studentId: new RegExp(`^${id.trim()}$`, 'i') }, 
                    { studentName: new RegExp(`^${id.trim()}$`, 'i') }
                ] 
            });
        }
        res.json({ count: certificates.length, certificates });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { issueCertificate, verifyCertificate, verifyCertificateFile, getStudentCertificates };
