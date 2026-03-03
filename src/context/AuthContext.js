import React, { createContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = React.useReducer(authReducer, initialState);

  const ROLE_PERMISSIONS = {
    super_admin: [
      'user:read',
      'user:write',
      'user:suspend',
      'ring:read',
      'ring:write',
      'ring:override',
      'wallet:read',
      'wallet:write',
      'logs:read',
      'role:manage',
      'esummit:read',
    ],
    co_admin: [
      'user:read',
      'user:write',
      'user:suspend',
      'ring:read',
      'ring:write',
      'wallet:read',
      'wallet:write',
      'logs:read',
    ],
    sub_admin: [
      'dashboard:read',
    ],
    e_summit_admin: [
      'esummit:read',
    ],
  };

  const normalizeRole = (role) => role?.toLowerCase?.() || '';
  const resolvePermissions = (role) => ROLE_PERMISSIONS[normalizeRole(role)] || [];
  const canAssignRole = (currentRole, targetRole) => {
    const safeCurrent = normalizeRole(currentRole);
    const safeTarget = normalizeRole(targetRole);
    if (safeCurrent === 'super_admin') return true;
    if (safeCurrent === 'co_admin') return safeTarget === 'sub_admin';
    return false;
  };

  const buildAdminData = ({ email, role, name, provider }) => ({
    id: 'admin_' + Date.now(),
    email: email,
    name: name || email.split('@')[0],
    role: normalizeRole(role) || 'sub_admin',
    permissions: resolvePermissions(role),
    loginTime: new Date().toISOString(),
    authProvider: provider || 'password',
  });

  const persistSession = async (adminData, provider = 'password') => {
    const token =
      'admin_token_' +
      provider +
      '_' +
      Date.now() +
      '_' +
      Math.random().toString(36).substr(2, 9);

    await AsyncStorage.setItem('adminToken', token);
    await AsyncStorage.setItem('adminData', JSON.stringify(adminData));
  };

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
          { email: 'super@cosmic.io', password: 'SuperAdmin#123', role: 'super_admin' },
          { email: 'coadmin@cosmic.io', password: 'CoAdmin#123', role: 'co_admin' },
          { email: 'subadmin@cosmic.io', password: 'SubAdmin#123', role: 'sub_admin' },
          { email: 'esummit@cosmic.io', password: 'ESummit#123', role: 'e_summit_admin' },
        ];

        const validAdmin = adminAccounts.find(
          acc => acc.email === email && acc.password === password
        );

        if (!validAdmin) {
          throw new Error('Invalid admin credentials. User app credentials are not accepted.');
        }

        const adminData = buildAdminData({
          email,
          role: validAdmin?.role,
          provider: 'password',
        });

        await persistSession(adminData, 'password');

        dispatch({
          type: 'SIGN_IN_SUCCESS',
          payload: adminData,
        });
      },

      signInWithGoogle: async () => {
        // Mock Google sign-in (replace with real provider flow)
        const googleAdmins = [
          { email: 'admin@cosmicattire.com', role: 'super_admin', name: 'Cosmic Admin' },
        ];

        const googleProfile = {
          email: 'admin@cosmicattire.com',
          name: 'Cosmic Admin',
        };

        const allowedAdmin = googleAdmins.find(admin => admin.email === googleProfile.email);

        if (!allowedAdmin) {
          throw new Error('Google account is not authorized for admin access.');
        }

        const adminData = buildAdminData({
          email: allowedAdmin.email,
          role: allowedAdmin.role,
          name: allowedAdmin.name,
          provider: 'google',
        });

        await persistSession(adminData, 'google');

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
      hasPermission: (permission) => {
        const safePermissions = state.user?.permissions || [];
        return safePermissions.includes(permission || '');
      },
      hasRole: (role) => {
        return normalizeRole(state.user?.role) === normalizeRole(role);
      },
      canAssignRole: (targetRole) => canAssignRole(state.user?.role, targetRole),
    }),
    [state.user]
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
