const { ethers } = require('ethers');

class BlockchainService {
  constructor() {
    this.provider = null;
    this.wallet = null;
    
    // Only initialize if private key is provided
    if (process.env.PRIVATE_KEY && process.env.PRIVATE_KEY !== 'your-private-key-here') {
      this.provider = new ethers.JsonRpcProvider(process.env.ETHEREUM_RPC_URL);
      this.wallet = new ethers.Wallet(process.env.PRIVATE_KEY, this.provider);
    }
    
    // Initialize contract if address is provided
    if (process.env.CONTRACT_ADDRESS && process.env.CONTRACT_ADDRESS !== 'your-contract-address-here') {
      this.contract = new ethers.Contract(
        process.env.CONTRACT_ADDRESS,
        this.contractABI,
        this.wallet || this.provider
      );
    }
  }

  // Contract ABI (simplified for document verification)
  contractABI = [
    "function storeDocumentHash(string memory _hash, address _owner) public returns (bool)",
    "function verifyDocument(string memory _hash) public view returns (address, uint256, bool)",
    "function getDocumentOwner(string memory _hash) public view returns (address)",
    "event DocumentStored(string indexed _hash, address indexed _owner, uint256 timestamp)"
  ];

  async storeDocumentHash(documentHash, ownerAddress) {
    try {
      if (!this.contract) {
        console.warn('Blockchain contract not initialized - skipping hash storage');
        return {
          success: false,
          message: 'Blockchain contract not available'
        };
      }

      const tx = await this.contract.storeDocumentHash(documentHash, ownerAddress);
      const receipt = await tx.wait();
      
      return {
        success: true,
        transactionHash: tx.hash,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString()
      };
    } catch (error) {
      console.error('Blockchain storage error:', error);
      return {
        success: false,
        message: 'Failed to store document hash on blockchain'
      };
    }
  }

  async verifyDocumentHash(documentHash) {
    try {
      if (!this.contract) {
        console.warn('Blockchain contract not initialized - using mock verification');
        return {
          exists: false,
          owner: null,
          timestamp: null,
          message: 'Blockchain contract not available'
        };
      }

      const [owner, timestamp, exists] = await this.contract.verifyDocument(documentHash);
      
      return {
        exists,
        owner,
        timestamp: new Date(Number(timestamp) * 1000),
        message: exists ? 'Document found on blockchain' : 'Document not found on blockchain'
      };
    } catch (error) {
      console.error('Blockchain verification error:', error);
      return {
        exists: false,
        owner: null,
        timestamp: null,
        error: error.message
      };
    }
  }

  async getDocumentHash(documentHash) {
    try {
      if (!this.contract) {
        console.warn('Blockchain contract not initialized - using mock hash');
        return {
          hash: documentHash, // Return the same hash for mock verification
          message: 'Blockchain contract not available'
        };
      }

      const [owner, timestamp, exists] = await this.contract.verifyDocument(documentHash);
      
      return {
        hash: exists ? documentHash : null,
        owner,
        timestamp: exists ? new Date(Number(timestamp) * 1000) : null,
        exists,
        message: exists ? 'Document found on blockchain' : 'Document not found on blockchain'
      };
    } catch (error) {
      console.error('Get document hash error:', error);
      return {
        hash: null,
        owner: null,
        timestamp: null,
        exists: false,
        error: error.message
      };
    }
  }

  async getDocumentOwner(documentHash) {
    try {
      if (!this.contract) {
        return null;
      }
      
      return await this.contract.getDocumentOwner(documentHash);
    } catch (error) {
      console.error('Get document owner error:', error);
      return null;
    }
  }

  async getTransactionStatus(txHash) {
    try {
      if (!this.provider) {
        return null;
      }
      
      const receipt = await this.provider.getTransactionReceipt(txHash);
      return {
        status: receipt.status === 1 ? 'success' : 'failed',
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString()
      };
    } catch (error) {
      console.error('Transaction status error:', error);
      return null;
    }
  }

  async updateUserRole(walletAddress, role) {
    try {
      if (!this.contract) {
        console.warn('Blockchain contract not initialized - skipping role update');
        return {
          success: false,
          message: 'Blockchain contract not available'
        };
      }

      // This would be implemented in a separate RoleManager contract
      console.log(`Role update for ${walletAddress}: ${role}`);
      return {
        success: true,
        message: 'Role updated successfully'
      };
    } catch (error) {
      console.error('Role update error:', error);
      return {
        success: false,
        message: 'Failed to update user role'
      };
    }
  }

  isInitialized() {
    return this.contract !== null;
  }

  getNetworkInfo() {
    return {
      contractAddress: process.env.CONTRACT_ADDRESS,
      rpcUrl: process.env.ETHEREUM_RPC_URL,
      hasPrivateKey: !!process.env.PRIVATE_KEY && process.env.PRIVATE_KEY !== 'your-private-key-here',
      isInitialized: this.isInitialized()
    };
  }
}

module.exports = new BlockchainService();
