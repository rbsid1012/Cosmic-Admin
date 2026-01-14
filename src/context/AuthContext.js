import React, { createContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = React.useReducer(authReducer, initialState);

  useEffect(() => {
    bootstrapAsync();
  }, []);

  const bootstrapAsync = async () => {
    try {
      dispatch({ type: 'RESTORE_TOKEN' });
      
      // Simulate loading from storage
      const userToken = await AsyncStorage.getItem('adminToken');
      const adminData = await AsyncStorage.getItem('adminData');
      
      setTimeout(() => {
        if (userToken && adminData) {
          dispatch({ 
            type: 'SIGN_IN_SUCCESS',
            payload: JSON.parse(adminData)
          });
        } else {
          dispatch({ type: 'RESTORE_TOKEN_FAILED' });
        }
      }, 500);
    } catch (e) {
      dispatch({ type: 'RESTORE_TOKEN_FAILED' });
    }
  };

  const authContext = React.useMemo(
    () => ({
      signIn: async (email, password) => {
        // Mock admin authentication
        if (!email || !password) {
          throw new Error('Email and password are required');
        }

        // Only allow admin credentials (for demo)
        const adminAccounts = [
          { email: 'admin@cosmicattire.com', password: 'AdminPass@2025' },
          { email: 'admin@cosmic.io', password: 'SecureAdmin#123' },
        ];

        const validAdmin = adminAccounts.find(
          acc => acc.email === email && acc.password === password
        );

        if (!validAdmin) {
          throw new Error('Invalid admin credentials. User app credentials are not accepted.');
        }

        // Generate mock token and admin data
        const adminData = {
          id: 'admin_' + Date.now(),
          email: email,
          name: email.split('@')[0],
          role: 'ADMIN',
          permissions: ['user:read', 'user:write', 'user:suspend', 'ring:read', 'ring:write', 'ring:override', 'wallet:read', 'wallet:write', 'logs:read'],
          loginTime: new Date().toISOString(),
        };

        const token = 'admin_token_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);

        // Store securely
        await AsyncStorage.setItem('adminToken', token);
        await AsyncStorage.setItem('adminData', JSON.stringify(adminData));

        dispatch({
          type: 'SIGN_IN_SUCCESS',
          payload: adminData,
        });
      },

      signOut: async () => {
        try {
          await AsyncStorage.removeItem('adminToken');
          await AsyncStorage.removeItem('adminData');
          dispatch({ type: 'SIGN_OUT' });
        } catch (e) {
          console.error('Sign out error:', e);
          dispatch({ type: 'SIGN_OUT' });
        }
      },

      signUp: async () => {
        // Admins cannot self-register
        throw new Error('Admin accounts must be created by system administrators.');
      },
    }),
    []
  );

  return (
    <AuthContext.Provider value={{ state, ...authContext }}>
      {children}
    </AuthContext.Provider>
  );
};

const initialState = {
  isLoading: true,
  isSignout: false,
  user: null,
};

const authReducer = (state, action) => {
  switch (action.type) {
    case 'RESTORE_TOKEN':
      return {
        ...state,
        isLoading: true,
      };
    case 'SIGN_IN_SUCCESS':
      return {
        ...state,
        isSignout: false,
        user: action.payload,
        isLoading: false,
      };
    case 'RESTORE_TOKEN_FAILED':
      return {
        ...state,
        isSignout: false,
        isLoading: false,
      };
    case 'SIGN_OUT':
      return {
        ...state,
        isSignout: true,
        user: null,
      };
    default:
      return state;
  }
};

export const useAuth = () => {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
