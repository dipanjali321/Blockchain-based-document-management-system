#!/bin/bash

echo "========================================"
echo "   BLOCKCHAIN DOCS - STARTUP SCRIPT"
echo "========================================"
echo

echo "[1/7] Checking if all required services are ready..."
echo

echo "[2/7] Installing dependencies..."
cd "$(dirname "$0")/backend"
if [ ! -d "node_modules" ]; then
    echo "Installing backend dependencies..."
    npm install
fi
cd "$(dirname "$0")/frontend"
if [ ! -d "node_modules" ]; then
    echo "Installing frontend dependencies..."
    npm install
fi
cd "$(dirname "$0")/blockchain"
if [ ! -d "node_modules" ]; then
    echo "Installing blockchain dependencies..."
    npm install
fi

echo "[3/7] Setting up environment files..."
cd "$(dirname "$0")/backend"
if [ ! -f ".env" ]; then
    echo "Creating backend .env from example..."
    cp .env.example .env
    echo "IMPORTANT: Edit backend/.env with your MongoDB and blockchain settings"
fi
cd "$(dirname "$0")/frontend"
if [ ! -f ".env" ]; then
    echo "Creating frontend .env from example..."
    cp .env.example .env
    echo "IMPORTANT: Edit frontend/.env with your API settings"
fi
cd "$(dirname "$0")/blockchain"
if [ ! -f ".env" ]; then
    echo "Creating blockchain .env from example..."
    cp .env.example .env
    echo "IMPORTANT: Edit blockchain/.env with your private key"
fi

echo "[4/7] Starting MongoDB..."
echo "Starting MongoDB... (Make sure MongoDB is installed)"
echo "Open a new terminal and run: mongod"
echo
read -p "Press Enter when MongoDB is running..."

echo "[5/7] Starting IPFS..."
echo "Starting IPFS... (Optional - you can use Pinata instead)"
echo "Open a new terminal and run: ipfs daemon"
echo
read -p "Press Enter when IPFS is running (or skip if using Pinata)..."

echo "[6/7] Deploying smart contracts..."
cd "$(dirname "$0")/blockchain"
echo "Starting Hardhat local node..."
npm run node &
HARDHAT_PID=$!

echo "Waiting 5 seconds for Hardhat node to start..."
sleep 5

echo "Deploying contracts to localhost..."
npm run deploy:local

echo "[7/7] Starting backend server..."
cd "$(dirname "$0")/backend"
echo "Starting backend server on port 5000..."
npm run dev &
BACKEND_PID=$!

echo "Waiting 3 seconds for backend to start..."
sleep 3

echo "[8/7] Starting frontend application..."
cd "$(dirname "$0")/frontend"
echo "Starting frontend on port 3000..."
npm start &
FRONTEND_PID=$!

echo "========================================"
echo "   SYSTEM STARTUP COMPLETE!"
echo "========================================"
echo
echo "Frontend: http://localhost:3000"
echo "Backend API: http://localhost:5000"
echo "Health Check: http://localhost:5000/health"
echo
echo "IMPORTANT: Make sure MetaMask is connected to localhost:8545 (Chain ID: 31337)"
echo "========================================"

# Function to cleanup background processes
cleanup() {
    echo "Stopping background processes..."
    kill $HARDHAT_PID 2>/dev/null
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    exit
}

# Trap Ctrl+C to cleanup
trap cleanup INT

# Wait for user to stop
wait
