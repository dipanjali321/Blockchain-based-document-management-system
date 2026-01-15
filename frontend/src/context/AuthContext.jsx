import React, { createContext, useContext, useReducer, useEffect } from 'react';
import walletService from '../services/wallet';
import { authAPI } from '../services/api';

const AuthContext = createContext();

const initialState = {
  isConnected: false,
  walletAddress: null,
  role: null,
  isLoading: false,
  error: null,
  network: null,
};

const authReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        isLoading: false,
      };
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };
    case 'WALLET_CONNECTED':
      return {
        ...state,
        isConnected: true,
        walletAddress: action.payload.walletAddress,
        network: action.payload.network,
        isLoading: false,
        error: null,
      };
    case 'WALLET_DISCONNECTED':
      return {
        ...state,
        ...initialState,
      };
    case 'ROLE_SET':
      return {
        ...state,
        role: action.payload,
        isLoading: false,
      };
    case 'AUTHENTICATED':
      return {
        ...state,
        isConnected: true,
        walletAddress: action.payload.wallet,
        role: action.payload.role,
        isLoading: false,
        error: null,
      };
    default:
      return state;
  }
};

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    const savedWallet = localStorage.getItem('walletAddress');
    const savedRole = localStorage.getItem('userRole');
    
    if (savedWallet) {
      dispatch({
        type: 'AUTHENTICATED',
        payload: {
          wallet: savedWallet,
          role: savedRole,
        },
      });
    }
  }, []);

  const connectWallet = async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'CLEAR_ERROR' });

    try {
      const result = await walletService.connectWallet();
      
      if (!result.success) {
        dispatch({ type: 'SET_ERROR', payload: result.message });
        return { success: false, message: result.message };
      }

      const network = await walletService.getNetwork();
      
      dispatch({
        type: 'WALLET_CONNECTED',
        payload: {
          walletAddress: result.account,
          network,
        },
      });

      localStorage.setItem('walletAddress', result.account);

      const authResult = await authAPI.walletLogin(result.account);
      
      if (authResult.data.role) {
        dispatch({ type: 'ROLE_SET', payload: authResult.data.role });
        localStorage.setItem('userRole', authResult.data.role);
      }

      return {
        success: true,
        walletAddress: result.account,
        role: authResult.data.role,
      };
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Connection failed';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      return { success: false, message: errorMessage };
    }
  };

  const selectRole = async (role) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'CLEAR_ERROR' });

    try {
      const result = await authAPI.selectRole(state.walletAddress, role);
      
      if (result.data.success) {
        dispatch({ type: 'ROLE_SET', payload: role });
        localStorage.setItem('userRole', role);
        return { success: true };
      } else {
        throw new Error('Role selection failed');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Role selection failed';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      return { success: false, message: errorMessage };
    }
  };

  const disconnectWallet = async () => {
    try {
      await walletService.disconnectWallet();
      dispatch({ type: 'WALLET_DISCONNECTED' });
      localStorage.removeItem('walletAddress');
      localStorage.removeItem('userRole');
    } catch (error) {
      console.error('Disconnect error:', error);
    }
  };

  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  const value = {
    ...state,
    connectWallet,
    selectRole,
    disconnectWallet,
    clearError,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
