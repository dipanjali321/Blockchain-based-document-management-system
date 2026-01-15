import React, { createContext, useContext, useReducer } from 'react';
import walletService from '../services/wallet';

const WalletContext = createContext();

const initialState = {
  isConnected: false,
  account: null,
  balance: null,
  network: null,
  isLoading: false,
  error: null
};

const walletReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload
      };
    
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        isLoading: false
      };
    
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null
      };
    
    case 'WALLET_CONNECTED':
      return {
        ...state,
        isConnected: true,
        account: action.payload.account,
        network: action.payload.network,
        isLoading: false,
        error: null
      };
    
    case 'WALLET_DISCONNECTED':
      return {
        ...initialState
      };
    
    case 'SET_BALANCE':
      return {
        ...state,
        balance: action.payload
      };
    
    case 'SET_NETWORK':
      return {
        ...state,
        network: action.payload
      };
    
    default:
      return state;
  }
};

export const WalletProvider = ({ children }) => {
  const [state, dispatch] = useReducer(walletReducer, initialState);

  const connectWallet = async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'CLEAR_ERROR' });

    try {
      const result = await walletService.connectWallet();
      
      if (result.success) {
        const network = await walletService.getNetwork();
        const balance = await walletService.getBalance();
        
        dispatch({
          type: 'WALLET_CONNECTED',
          payload: {
            account: result.account,
            network
          }
        });
        
        if (balance) {
          dispatch({ type: 'SET_BALANCE', payload: balance });
        }
      } else {
        dispatch({ type: 'SET_ERROR', payload: result.message });
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
    }
  };

  const disconnectWallet = async () => {
    try {
      await walletService.disconnectWallet();
      dispatch({ type: 'WALLET_DISCONNECTED' });
    } catch (error) {
      console.error('Disconnect error:', error);
    }
  };

  const updateBalance = async () => {
    try {
      const balance = await walletService.getBalance();
      if (balance) {
        dispatch({ type: 'SET_BALANCE', payload: balance });
      }
    } catch (error) {
      console.error('Balance update error:', error);
    }
  };

  const updateNetwork = async () => {
    try {
      const network = await walletService.getNetwork();
      dispatch({ type: 'SET_NETWORK', payload: network });
    } catch (error) {
      console.error('Network update error:', error);
    }
  };

  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  const value = {
    ...state,
    connectWallet,
    disconnectWallet,
    updateBalance,
    updateNetwork,
    clearError
  };

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
};

export default WalletContext;
