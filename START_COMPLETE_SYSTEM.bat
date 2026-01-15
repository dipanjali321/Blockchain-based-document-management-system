@echo off
echo ========================================
echo    BLOCKCHAIN DOCS - STARTUP SCRIPT
echo ========================================
echo.

echo [1/7] Checking if all required services are ready...
echo.

echo [2/7] Installing dependencies...
cd /d "%~dp0\backend"
if not exist "node_modules" (
    echo Installing backend dependencies...
    call npm install
)
cd /d "%~dp0\frontend"
if not exist "node_modules" (
    echo Installing frontend dependencies...
    call npm install
)
cd /d "%~dp0\blockchain"
if not exist "node_modules" (
    echo Installing blockchain dependencies...
    call npm install
)

echo [3/7] Setting up environment files...
cd /d "%~dp0\backend"
if not exist ".env" (
    echo Creating backend .env from example...
    copy .env.example .env
    echo IMPORTANT: Edit backend\.env with your MongoDB and blockchain settings
)
cd /d "%~dp0\frontend"
if not exist ".env" (
    echo Creating frontend .env from example...
    copy .env.example .env
    echo IMPORTANT: Edit frontend\.env with your API settings
)
cd /d "%~dp0\blockchain"
if not exist ".env" (
    echo Creating blockchain .env from example...
    copy .env.example .env
    echo IMPORTANT: Edit blockchain\.env with your private key
)

echo [4/7] Starting MongoDB...
echo Starting MongoDB... (Make sure MongoDB is installed)
echo Open a new terminal and run: mongod
echo.
pause

echo [5/7] Starting IPFS...
echo Starting IPFS... (Optional - you can use Pinata instead)
echo Open a new terminal and run: ipfs daemon
echo.
pause

echo [6/7] Deploying smart contracts...
cd /d "%~dp0\blockchain"
echo Starting Hardhat local node...
start /B cmd /C "npm run node"

echo Waiting 5 seconds for Hardhat node to start...
timeout /t 5

echo Deploying contracts to localhost...
call npm run deploy:local

echo [7/7] Starting backend server...
cd /d "%~dp0\backend"
echo Starting backend server on port 5000...
start /B cmd /C "npm run dev"

echo Waiting 3 seconds for backend to start...
timeout /t 3

echo [8/7] Starting frontend application...
cd /d "%~dp0\frontend"
echo Starting frontend on port 3000...
start /B cmd /C "npm start"

echo ========================================
echo    SYSTEM STARTUP COMPLETE!
echo ========================================
echo.
echo Frontend: http://localhost:3000
echo Backend API: http://localhost:5000
echo Health Check: http://localhost:5000/health
echo.
echo IMPORTANT: Make sure MetaMask is connected to localhost:8545 (Chain ID: 31337)
echo ========================================
pause
