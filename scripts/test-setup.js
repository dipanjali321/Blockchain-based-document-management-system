#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🔍 Testing Project Setup...\n');

// Test 1: Check if all required files exist
const requiredFiles = [
  'backend/package.json',
  'backend/server.js',
  'backend/.env.example',
  'frontend/package.json',
  'frontend/src/App.jsx',
  'frontend/src/services/wallet.js',
  'blockchain/package.json',
  'blockchain/hardhat.config.js',
  'blockchain/contracts/DocumentRegistry.sol',
  'blockchain/contracts/RoleManager.sol'
];

console.log('📁 Checking required files...');
let allFilesExist = true;

requiredFiles.forEach(file => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    console.log(`✅ ${file}`);
  } else {
    console.log(`❌ ${file} - MISSING`);
    allFilesExist = false;
  }
});

// Test 2: Check package.json dependencies
console.log('\n📦 Checking package.json files...');

try {
  const backendPackage = require('./backend/package.json');
  const frontendPackage = require('./frontend/package.json');
  const blockchainPackage = require('./blockchain/package.json');

  // Check critical dependencies
  const backendDeps = ['express', 'mongoose', 'ethers', 'cors', 'dotenv'];
  const frontendDeps = ['react', 'react-router-dom', 'ethers', 'axios'];
  const blockchainDeps = ['hardhat', 'ethers'];

  console.log('Backend dependencies:');
  backendDeps.forEach(dep => {
    if (backendPackage.dependencies[dep]) {
      console.log(`✅ ${dep}@${backendPackage.dependencies[dep]}`);
    } else {
      console.log(`❌ ${dep} - MISSING`);
      allFilesExist = false;
    }
  });

  console.log('\nFrontend dependencies:');
  frontendDeps.forEach(dep => {
    if (frontendPackage.dependencies[dep]) {
      console.log(`✅ ${dep}@${frontendPackage.dependencies[dep]}`);
    } else {
      console.log(`❌ ${dep} - MISSING`);
      allFilesExist = false;
    }
  });

  console.log('\nBlockchain dependencies:');
  blockchainDeps.forEach(dep => {
    if (blockchainPackage.dependencies[dep]) {
      console.log(`✅ ${dep}@${blockchainPackage.dependencies[dep]}`);
    } else {
      console.log(`❌ ${dep} - MISSING`);
      allFilesExist = false;
    }
  });

} catch (error) {
  console.log('❌ Error reading package.json files:', error.message);
  allFilesExist = false;
}

// Test 3: Check environment files
console.log('\n🔧 Checking environment files...');
const envFiles = [
  'backend/.env.example',
  'frontend/.env.example',
  'blockchain/.env.example'
];

envFiles.forEach(file => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    console.log(`✅ ${file}`);
  } else {
    console.log(`❌ ${file} - MISSING`);
    allFilesExist = false;
  }
});

// Test 4: Check for syntax errors in key files
console.log('\n🔍 Checking for syntax errors...');

try {
  // Check backend server
  require('./backend/server.js');
  console.log('✅ backend/server.js - Syntax OK');
} catch (error) {
  console.log(`❌ backend/server.js - Syntax Error: ${error.message}`);
  allFilesExist = false;
}

try {
  // Check frontend App.jsx
  const fs = require('fs');
  const appContent = fs.readFileSync('./frontend/src/App.jsx', 'utf8');
  // Basic JSX syntax check
  if (appContent.includes('export default') && appContent.includes('function App')) {
    console.log('✅ frontend/src/App.jsx - Basic structure OK');
  } else {
    console.log('❌ frontend/src/App.jsx - Structure issue');
    allFilesExist = false;
  }
} catch (error) {
  console.log(`❌ frontend/src/App.jsx - Error: ${error.message}`);
  allFilesExist = false;
}

// Final result
console.log('\n' + '='.repeat(50));
if (allFilesExist) {
  console.log('🎉 All tests passed! Project setup is correct.');
  console.log('\n📋 Next steps:');
  console.log('1. Copy .env.example files to .env and configure');
  console.log('2. Run: cd backend && npm install');
  console.log('3. Run: cd frontend && npm install');
  console.log('4. Run: cd blockchain && npm install');
  console.log('5. Start MongoDB and IPFS');
  console.log('6. Deploy smart contracts');
  console.log('7. Start backend and frontend');
} else {
  console.log('❌ Some tests failed. Please fix the issues above.');
  process.exit(1);
}
