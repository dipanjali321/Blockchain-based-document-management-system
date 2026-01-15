import { ethers } from 'ethers';

class WalletService {
  constructor() {
    this.provider = null;
    this.signer = null;
    this.account = null;
  }

  async connectWallet() {
    try {
      if (typeof window.ethereum === 'undefined') {
        throw new Error('MetaMask is not installed. Please install MetaMask to continue.');
      }

      // Check if we're on the right network
      const chainId = await window.ethereum.request({ method: 'eth_chainId' });
      const expectedChainId = '0x7a69'; // 31337 in hex for localhost
      
      if (chainId !== expectedChainId) {
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: expectedChainId }],
          });
        } catch (switchError) {
          // This error code indicates that the chain has not been added to MetaMask
          if (switchError.code === 4902) {
            await window.ethereum.request({
              method: 'wallet_addEthereumChain',
              params: [
                {
                  chainId: expectedChainId,
                  chainName: 'Localhost 8545',
                  rpcUrls: ['http://localhost:8545'],
                  nativeCurrency: {
                    name: 'ETH',
                    symbol: 'ETH',
                    decimals: 18,
                  },
                },
              ],
            });
          } else {
            throw new Error('Please switch to the correct network');
          }
        }
      }

      // Request account access
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      
      if (accounts.length === 0) {
        throw new Error('No accounts found. Please connect an account.');
      }
      
      this.provider = new ethers.BrowserProvider(window.ethereum);
      this.signer = await this.provider.getSigner();
      this.account = await this.signer.getAddress();

      // Listen for account changes
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length === 0) {
          this.disconnectWallet();
          window.location.reload();
        } else {
          this.account = accounts[0];
          window.location.reload();
        }
      });

      // Listen for network changes
      window.ethereum.on('chainChanged', () => {
        window.location.reload();
      });

      return {
        success: true,
        account: this.account,
        message: 'Wallet connected successfully'
      };
    } catch (error) {
      console.error('Wallet connection error:', error);
      let errorMessage = 'Failed to connect wallet';
      
      if (error.code === 4001) {
        errorMessage = 'User rejected the request.';
      } else if (error.code === -32002) {
        errorMessage = 'Please open MetaMask and complete the connection.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      return {
        success: false,
        message: errorMessage
      };
    }
  }

  async disconnectWallet() {
    this.provider = null;
    this.signer = null;
    this.account = null;
    localStorage.removeItem('walletAddress');
    localStorage.removeItem('userRole');
  }

  async getNetwork() {
    if (!this.provider) {
      return null;
    }
    
    try {
      const network = await this.provider.getNetwork();
      return {
        name: network.name,
        chainId: Number(network.chainId)
      };
    } catch (error) {
      console.error('Get network error:', error);
      return null;
    }
  }

  async getBalance() {
    if (!this.provider || !this.account) {
      return null;
    }

    try {
      const balance = await this.provider.getBalance(this.account);
      return ethers.formatEther(balance);
    } catch (error) {
      console.error('Get balance error:', error);
      return null;
    }
  }

  async signMessage(message) {
    if (!this.signer) {
      throw new Error('Wallet not connected');
    }

    try {
      return await this.signer.signMessage(message);
    } catch (error) {
      console.error('Sign message error:', error);
      throw error;
    }
  }

  isConnected() {
    return !!this.account;
  }

  getAccount() {
    return this.account;
  }

  formatAddress(address) {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  }

  isValidAddress(address) {
    return ethers.isAddress(address);
  }
}

const walletService = new WalletService();
export default walletService;
