const Certificate = require('../models/Certificate');
const { pinFileToIPFS } = require('../services/pinata');
const { issueCertificateOnChain, verifyCertificateOnChain } = require('../services/blockchain');
const { detectPotentialDuplicates } = require('../services/aiMatcher');
const crypto = require('crypto');
const mongoose = require('mongoose');
const { CertStore } = require('../db/memoryStore');

const issueCertificate = async (req, res) => {
    try {
        const { studentName, studentId, course } = req.body;
        const file = req.file;

        if (!file) return res.status(400).json({ error: 'Certificate file is required' });

        // Generate SHA256 hash of the file
        const hash = crypto.createHash('sha256').update(file.buffer).digest('hex');

        // Check if hash already exists (Memory or DB)
        if (mongoose.connection.readyState !== 1) {
            if (CertStore.findByHash(hash)) return res.status(400).json({ error: 'Already issued (Duplicate Hash).' });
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
            CertStore.create(certData);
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
            // FORGIVING SEARCH: Match by _id, studentId, or studentName
            certificate = CertStore.findByIdOrName(id);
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
            certificate = CertStore.findByHash(hash);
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
            certificates = CertStore.findByStudent(id);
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
