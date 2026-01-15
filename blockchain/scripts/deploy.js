const { ethers } = require('ethers');
require('dotenv').config();

async function deploy() {
  console.log('Deploying smart contracts...');

  try {
    // Get signer
    const provider = new ethers.JsonRpcProvider(process.env.ETHEREUM_RPC_URL);
    const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

    // Deploy DocumentRegistry
    console.log('Deploying DocumentRegistry...');
    const DocumentRegistry = await ethers.getContractFactory('DocumentRegistry.sol');
    const documentRegistry = await DocumentRegistry.connect(wallet).deploy();
    await documentRegistry.waitForDeployment();
    console.log('DocumentRegistry deployed to:', documentRegistry.target);

    // Deploy RoleManager
    console.log('Deploying RoleManager...');
    const RoleManager = await ethers.getContractFactory('RoleManager.sol');
    const roleManager = await RoleManager.connect(wallet).deploy();
    await roleManager.waitForDeployment();
    console.log('RoleManager deployed to:', roleManager.target);

    // Save deployment info
    const deploymentInfo = {
      documentRegistry: {
        address: documentRegistry.target,
        transactionHash: documentRegistry.deploymentTransaction().hash
      },
      roleManager: {
        address: roleManager.target,
        transactionHash: roleManager.deploymentTransaction().hash
      },
      network: await provider.getNetwork(),
      deployedAt: new Date().toISOString()
    };

    console.log('\n=== Deployment Summary ===');
    console.log('Network:', deploymentInfo.network);
    console.log('DocumentRegistry:', deploymentInfo.documentRegistry);
    console.log('RoleManager:', deploymentInfo.roleManager);
    console.log('Deployed at:', deploymentInfo.deployedAt);

    // Save to file
    const fs = require('fs');
    fs.writeFileSync(
      './deployment.json',
      JSON.stringify(deploymentInfo, null, 2)
    );

    console.log('\nDeployment info saved to deployment.json');
    console.log('Update your .env file with the new contract addresses');

  } catch (error) {
    console.error('Deployment failed:', error);
    process.exit(1);
  }
}

// Run deployment
if (require.main === module) {
  deploy();
}

module.exports = { deploy };
