# Blockchain Certificate Verification Backend

A secure, decentralized backend system for issuing and verifying certificates using Polygon Blockchain, IPFS (Pinata), and Node.js.

## Tech Stack
- **Node.js + Express**: API Server
- **Solidity + Hardhat**: Smart Contracts
- **Ethers.js**: Blockchain Interaction
- **MongoDB**: Metadata Storage
- **IPFS (Pinata)**: Distributed File Storage
- **JWT**: Authentication

---

## 🛠 Setup Guide

### 1. Prerequisite
- [Node.js](https://nodejs.org/) installed
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) or Local MongoDB
- [Pinata](https://www.pinata.cloud/) Account (for IPFS)
- [Alchemy](https://dashboard.alchemy.com/) or Infura account (for Polygon RPC)
- Metamask (with some Amoy Testnet MATIC)

### 2. Environment Variables (`.env`)
Create a `.env` file in the `backend/` directory:

```env
PORT=5000
MONGO_URI=mongodb+srv://your_mongo_url
JWT_SECRET=your_jwt_secret

# Blockchain
RPC_URL=https://polygon-amoy.g.alchemy.com/v2/YOUR_API_KEY
PRIVATE_KEY=your_wallet_private_key
CONTRACT_ADDRESS=your_deployed_contract_address

# IPFS (Pinata)
PINATA_JWT=your_pinata_jwt_token
```

### 3. Installation
```bash
cd backend
npm install
```

---

## 📦 Smart Contract Deployment

1. Compile the contract:
   ```bash
   npx hardhat compile
   ```
2. Deploy to Polygon Amoy Testnet:
   ```bash
   npx hardhat run scripts/deploy.js --network polygonAmoy
   ```
3. Copy the **Contract Address** printed in the console and paste it into your `.env` file.

---

## 🚀 Running the Server

```bash
# Development
node src/index.js
```

---

## 📖 API Documentation

### Auth Endpoints
- `POST /auth/register`: Register new user (`name`, `email`, `password`, `role: admin/student`)
- `POST /auth/login`: Login and receive JWT (`email`, `password`)

### Certificate Endpoints
- `POST /cert/issue`: Issue a certificate (Requires `admin` role, Multer file upload, `studentName`, `studentId`, `course`)
- `GET /cert/verify/:id`: Verify a certificate using its MongoDB ObjectId.
- `GET /cert/student/:id`: Get all certificates for a specific student ID.

---

## ☁️ Deployment Guides

### Backend (Railway / Render)
1. Push your `backend/` code to a GitHub repo.
2. Link the project to Railway/Render.
3. Add all `.env` variables in the deployment dashboard.
4. Set the Root Directory to `backend/`.
5. Start command: `node src/index.js`.

### Frontend (Vercel)
1. Connect your React frontend to Vercel.
2. Update the `api.js` base URL to point to your deployed backend.

### Smart Contract
- Already covered by Hardhat deployment! Ensure you have funded your wallet with Amoy testnet tokens from a faucet.

---

## 🤖 AI Search & Security
- **Similarity Detection**: Uses Levenshtein distance to flag suspicious duplicate uploads.
- **On-Chain Check**: Every verification request cross-checks the cryptographic hash stored on the blockchain.
