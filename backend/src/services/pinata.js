const axios = require('axios');
const FormData = require('form-data');

const pinFileToIPFS = async (fileBuffer, fileName) => {
    // DEMO BYPASS: Check for missing or placeholder JWT
    if (!process.env.PINATA_JWT || process.env.PINATA_JWT.includes('your_')) {
        console.warn("⚠️ Pinata JWT missing. Using MOCK IPFS Hash.");
        return "Qm_mock_ipfs_hash_" + Math.random().toString(36).substring(7);
    }

    try {
        const formData = new FormData();
        formData.append('file', fileBuffer, { filename: fileName });
        
        const res = await axios.post("https://api.pinata.cloud/pinning/pinFileToIPFS", formData, {
            maxBodyLength: "Infinity",
            headers: {
                'Content-Type': `multipart/form-data; boundary=${formData._boundary}`,
                'Authorization': `Bearer ${process.env.PINATA_JWT}`
            }
        });
        return res.data.IpfsHash;
    } catch (error) {
        console.error("Error pinning to IPFS:", error);
        throw new Error("Failed to upload to IPFS: " + (error.response?.data?.error?.details || error.message));
    }
};

const pinJSONToIPFS = async (jsonBody) => {
    // DEMO BYPASS: Check for missing or placeholder JWT
    if (!process.env.PINATA_JWT || process.env.PINATA_JWT.includes('your_')) {
        return "Qm_mock_json_hash_" + Math.random().toString(36).substring(7);
    }

    try {
        const res = await axios.post("https://api.pinata.cloud/pinning/pinJSONToIPFS", jsonBody, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.PINATA_JWT}`
            }
        });
        return res.data.IpfsHash;
    } catch (error) {
        console.error("Error pinning JSON to IPFS:", error);
        throw new Error("Failed to upload JSON to IPFS: " + (error.response?.data?.error?.details || error.message));
    }
};

module.exports = { pinFileToIPFS, pinJSONToIPFS };
