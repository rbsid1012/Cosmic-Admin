import React, { createContext, useEffect } from 'react';
import databaseService, { supabase } from '../services/supabaseDatabase';

export const AuthContext = createContext();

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

// Maps a platform_admins row (+ its auth user) to the shape every screen reads.
const toAppUser = (adminRow, authUser, avatarUrl) => ({
  id: adminRow.id,
  authUserId: adminRow.user_id || authUser?.id,
  email: adminRow.email || authUser?.email,
  name: adminRow.full_name || (adminRow.email || authUser?.email || '').split('@')[0],
  role: normalizeRole(adminRow.role),
  permissions: resolvePermissions(adminRow.role),
  avatarUrl: avatarUrl || null,
  loginTime: new Date().toISOString(),
  authProvider: 'password',
});

// platform_admins has no avatar column — the real photo lives on profiles
// (the same customer-facing table every other admin-app screen already
// reads avatar_url from, see adminData.js). Best-effort: a missing row or
// network hiccup just falls back to the initials avatar, never blocks login.
const fetchAvatarUrl = async (userId) => {
  if (!userId) return null;
  try {
    const { data } = await supabase.from('profiles').select('avatar_url').eq('user_id', userId).maybeSingle();
    return data?.avatar_url || null;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = React.useReducer(authReducer, initialState);

  // Restores session on app launch: Supabase's own client already persists
  // the session in AsyncStorage (see supabaseDatabase.js's createClient
  // config), so this just re-checks it's still a valid, active admin.
  useEffect(() => {
    let cancelled = false;

    (async () => {
      dispatch({ type: 'RESTORE_TOKEN' });
      try {
        const { data } = await supabase.auth.getSession();
        if (!data.session) {
          if (!cancelled) dispatch({ type: 'RESTORE_TOKEN_FAILED' });
          return;
        }

        const admin = await databaseService.getCurrentAdmin();
        if (!admin) {
          if (!cancelled) dispatch({ type: 'RESTORE_TOKEN_FAILED' });
          return;
        }

        const avatarUrl = await fetchAvatarUrl(admin.user_id);

        if (!cancelled) {
          dispatch({
            type: 'SIGN_IN_SUCCESS',
            payload: toAppUser(admin, data.session.user, avatarUrl),
          });
        }
      } catch (e) {
        console.error('Session restore error:', e);
        if (!cancelled) dispatch({ type: 'RESTORE_TOKEN_FAILED' });
      }
    })();

    return () => { cancelled = true; };
  }, []);

  const authContext = React.useMemo(
    () => ({
      signIn: async (email, password) => {
        if (!email || !password) {
          throw new Error('Email and password are required');
        }

        const { user, admin } = await databaseService.loginAdmin(email.trim(), password);
        const avatarUrl = await fetchAvatarUrl(admin.user_id);

        dispatch({
          type: 'SIGN_IN_SUCCESS',
          payload: toAppUser(admin, user, avatarUrl),
        });
      },

      signInWithGoogle: async () => {
        // Real Google OAuth (supabase.auth.signInWithOAuth) needs redirect/
        // deep-link config that isn't set up yet — surfaced honestly instead
        // of a fake always-succeeds bypass sitting next to real auth.
        throw new Error('Google sign-in is not set up yet. Use email + password.');
      },

      signOut: async () => {
        try {
          await databaseService.logoutAdmin();
        } catch (e) {
          console.error('Sign out error:', e);
        } finally {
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
