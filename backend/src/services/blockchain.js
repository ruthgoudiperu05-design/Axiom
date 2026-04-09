const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");

let contractCache = null;

const getContract = () => {
    if (contractCache) return contractCache;
    
    // Fallback if env vars missing
    if (!process.env.RPC_URL || !process.env.PRIVATE_KEY || !process.env.CONTRACT_ADDRESS || process.env.CONTRACT_ADDRESS.includes('your_')) {
        console.warn("⚠️ Blockchain env vars missing. Entering 'Mock Blockchain' Demo Mode.");
        return null; // Signals Demo Mode
    }

    try {
        const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
        const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
        
        let abi;
        try {
            const artifactPath = path.resolve(__dirname, "../../artifacts/contracts/CertificateStore.sol/CertificateStore.json");
            const artifact = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));
            abi = artifact.abi;
        } catch (e) {
            console.warn("ABI not found, fallback to basic ABI.");
            abi = [
                "function issueCertificate(string memory _hash) public",
                "function verifyCertificate(string memory _hash) public view returns (bool, address, uint256)"
            ];
        }

        contractCache = new ethers.Contract(process.env.CONTRACT_ADDRESS, abi, wallet);
        return contractCache;
    } catch (err) {
        console.error("❌ Blockchain connection failed. Using 'Mock Blockchain' instead.");
        return null;
    }
};

const issueCertificateOnChain = async (hash) => {
    const contract = getContract();
    
    // DEMO BYPASS: Return a mock Transaction Hash if contract is missing
    if (!contract) {
        console.log("Axiom: Mock Blockchain Transaction Generated for hash: ", hash);
        return "0x7892abc" + Math.random().toString(36).substring(7);
    }
    
    const tx = await contract.issueCertificate(hash);
    const receipt = await tx.wait(); // Wait for confirmation
    return receipt.hash;
};

const verifyCertificateOnChain = async (hash) => {
    const contract = getContract();
    
    // DEMO BYPASS: Return a valid mock verification state
    if (!contract) {
        return {
            isValid: true,
            issuedBy: "0x123...mock_admin",
            timestamp: Date.now().toString()
        };
    }
    
    const result = await contract.verifyCertificate(hash);
    return {
        isValid: result[0],
        issuedBy: result[1],
        timestamp: result[2].toString()
    };
};

module.exports = { issueCertificateOnChain, verifyCertificateOnChain };
