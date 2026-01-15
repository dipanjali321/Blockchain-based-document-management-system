# Quick Start Guide - Fixed Version

## Prerequisites
- Node.js (v16 or higher)
- MongoDB
- MetaMask browser extension
- Git

## Installation Steps

### 1. Install Dependencies
```bash
# Backend dependencies
cd backend
npm install

# Frontend dependencies
cd ../frontend
npm install

# Blockchain dependencies
cd ../blockchain
npm install
```

### 2. Environment Setup

#### Backend (.env)
```bash
cd backend
cp .env.example .env
# Edit .env with your configuration
```

#### Frontend (.env)
```bash
cd ../frontend
cp .env.example .env
# Edit .env with your configuration
```

#### Blockchain (.env)
```bash
cd ../blockchain
cp .env.example .env
# Edit .env with your configuration
```

### 3. Start MongoDB
```bash
# On Windows
mongod

# On macOS/Linux
sudo systemctl start mongod
# or
mongod
```

### 4. Deploy Smart Contracts
```bash
cd blockchain

# Start local Hardhat network (in one terminal)
npm run node

# Deploy contracts (in another terminal)
npm run deploy:local
```

### 5. Update Contract Addresses
After deployment, update the `CONTRACT_ADDRESS` in your backend/.env file with the address from deployment.json.

### 6. Start Applications

#### Backend Server
```bash
cd backend
npm run dev
```

#### Frontend Application
```bash
cd frontend
npm start
```

### 7. Setup MetaMask
1. Install MetaMask browser extension
2. Add Localhost 8545 network:
   - Network Name: Localhost 8545
   - RPC URL: http://localhost:8545
   - Chain ID: 31337
   - Currency Symbol: ETH
3. Import account from private key (check blockchain/.env)

### 8. Access Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- Health Check: http://localhost:5000/health

## Common Issues & Solutions

### MetaMask Connection Issues
- Ensure MetaMask is installed and unlocked
- Check that you're on the correct network (Chain ID: 31337)
- Clear browser cache if needed

### MongoDB Connection Issues
- Ensure MongoDB is running
- Check connection string in .env file
- Verify MongoDB is accessible on configured port

### IPFS Issues
- Install and run IPFS daemon: `ipfs daemon`
- Or use Pinata/Infura IPFS service
- Update IPFS_API_URL in .env

### Blockchain Issues
- Ensure Hardhat node is running
- Check contract addresses in .env
- Verify private key configuration

## Development Workflow
1. Start MongoDB
2. Start Hardhat node
3. Deploy contracts (if needed)
4. Start backend server
5. Start frontend application
6. Connect MetaMask and test

## Testing
- Run backend tests: `cd backend && npm test`
- Run frontend tests: `cd frontend && npm test`
- Run blockchain tests: `cd blockchain && npm test`
