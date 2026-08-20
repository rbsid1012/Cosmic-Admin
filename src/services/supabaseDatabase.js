/**
 * Supabase client + admin authentication for the Cosmic Admin app.
 *
 * Everything beyond login/logout/session-restore lives in adminData.js,
 * which queries the real schema directly. This file used to also contain
 * getAllUsers/suspendUser/forceUnblockRing/disableRingGlobally/
 * markRingAsStolen/getWalletByUserId/disableUserWallet/enableUserWallet/
 * setTransactionLimits/getTransactionHistory/getAuditLogs/
 * calculateDashboardStats/subscribeToAuditLogs/subscribeToUsers/
 * subscribeToRings/unsubscribe — all of it referenced tables/columns that
 * don't exist in the real schema (`users`, `system_alerts`, `audit_logs`,
 * `rings.block_history`/`is_stolen`, `wallets.is_enabled`/`daily_limit`) and
 * had zero callers anywhere in the app (confirmed via a full-repo grep for
 * `databaseService.<method>`). Trimmed rather than fixed, since the real
 * equivalents already exist in adminData.js against the actual schema.
 */

import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://your-project.supabase.co';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'your-anon-key';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  localStorage: AsyncStorage,
  autoRefreshToken: true,
  persistSession: true,
  detectSessionInUrl: false,
});

class SupabaseDatabase {
  constructor() {
    this.client = supabase;
  }

  /**
   * Admin login with email and password
   */
  async loginAdmin(email, password) {
    try {
      const { data, error } = await this.client.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      // Verify platform-admin role (see supabase_migration_platform_admins.sql —
      // sign-in alone only proves this is a real Cosmic Attire account, not
      // that it's staff)
      const { data: adminData, error: adminError } = await this.client
        .from('platform_admins')
        .select('*')
        .eq('user_id', data.user.id)
        .single();

      if (adminError || !adminData) {
        await this.client.auth.signOut();
        throw new Error('This account is not registered as an admin.');
      }

      if (!adminData.is_active) {
        await this.client.auth.signOut();
        throw new Error('Admin account is inactive');
      }

      // Log successful login
      await this.logAdminAction(
        data.user.id,
        email,
        'admin_login',
        'admin',
        adminData.id,
        adminData.full_name,
        'Admin login successful'
      );

      return {
        user: data.user,
        admin: adminData,
        session: data.session,
      };
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  /**
   * Admin logout
   */
  async logoutAdmin() {
    try {
      const { error } = await this.client.auth.signOut();
      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    }
  }

  /**
   * Get current admin session
   */
  async getCurrentAdmin() {
    try {
      const { data, error } = await this.client.auth.getSession();
      if (error) throw error;

      if (!data.session) return null;

      // Get admin profile
      const { data: adminData, error: adminError } = await this.client
        .from('platform_admins')
        .select('*')
        .eq('user_id', data.session.user.id)
        .single();

      if (adminError || !adminData?.is_active) return null;

      return { ...adminData, authUser: data.session.user };
    } catch (error) {
      console.error('Error getting current admin:', error);
      return null;
    }
  }

  /**
   * Log admin action (automatically called by action methods)
   * @param adminUserId - the admin's auth.users id (Supabase Auth uid), not
   *   their platform_admins row id — that's what user_logs.user_id FKs to.
   */
  async logAdminAction(
    adminUserId,
    adminEmail,
    actionType,
    targetType,
    targetId,
    targetName,
    description,
    status = 'completed',
    errorMessage = null,
    metadata = {}
  ) {
    try {
      // user_logs (supabase_migration_org_domain.sql) has no admin-shaped
      // columns — everything beyond user_id/action/created_at folds into
      // `details`, and organization_id stays null (platform-wide action).
      const { data, error } = await this.client.from('user_logs').insert([
        {
          user_id: adminUserId,
          action: actionType,
          organization_id: null,
          details: {
            admin_email: adminEmail,
            target_type: targetType,
            target_id: targetId,
            target_name: targetName,
            description,
            status,
            error_message: errorMessage,
            ...metadata,
          },
        },
      ]);

      if (error) throw error;
      return data;
    } catch (error) {
      // console.warn, not .error — Expo's dev LogBox treats console.error as
      // a fatal red-screen overlay, which would defeat the entire point of
      // "logging failures should not break the app" below.
      console.warn('Error logging action:', error);
    }
  }
}

// Export singleton instance
export default new SupabaseDatabase();
