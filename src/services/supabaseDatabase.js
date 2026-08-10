/**
 * Supabase Database Service
 * Complete integration for COSMIC Admin App
 * 
 * This file handles all database operations for the admin app
 * including users, rings, wallets, and audit logging
 */

import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ========================================
// SUPABASE CONFIGURATION
// ========================================

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://your-project.supabase.co';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'your-anon-key';

// Initialize Supabase client
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  localStorage: AsyncStorage,
  autoRefreshToken: true,
  persistSession: true,
  detectSessionInUrl: false,
});

// ========================================
// DATABASE SERVICE CLASS
// ========================================

class SupabaseDatabase {
  constructor() {
    this.client = supabase;
  }

  // ========================================
  // ADMIN AUTHENTICATION
  // ========================================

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

  // ========================================
  // USER MANAGEMENT
  // ========================================

  /**
   * Get all users with optional filters
   */
  async getAllUsers(filter = {}) {
    try {
      let query = this.client.from('users').select('*, rings(*)');

      if (filter.status) {
        query = query.eq('status', filter.status);
      }

      if (filter.search) {
        query = query.or(`email.ilike.%${filter.search}%,full_name.ilike.%${filter.search}%`);
      }

      if (filter.limit) {
        query = query.limit(filter.limit);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching users:', error);
      throw error;
    }
  }

  /**
   * Get user by ID with full details
   */
  async getUserById(userId) {
    try {
      const { data, error } = await this.client
        .from('users')
        .select(
          `
          *,
          rings(*),
          wallets(*),
          transactions(*)
        `
        )
        .eq('id', userId)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching user:', error);
      throw error;
    }
  }

  /**
   * Search users by name or email
   */
  async searchUsers(query) {
    try {
      const { data, error } = await this.client
        .from('users')
        .select('*')
        .or(`email.ilike.%${query}%,full_name.ilike.%${query}%`)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error searching users:', error);
      throw error;
    }
  }

  /**
   * Suspend user account
   */
  async suspendUser(userId, reason, adminId) {
    try {
      const { data, error } = await this.client
        .from('users')
        .update({
          status: 'suspended',
          block_reason: reason,
          blocked_by: adminId,
          blocked_at: new Date().toISOString(),
        })
        .eq('id', userId)
        .select()
        .single();

      if (error) throw error;

      // Log action
      await this.logAdminAction(
        adminId,
        (await this.getCurrentAdmin())?.email,
        'suspend_user',
        'user',
        userId,
        data.full_name,
        `User suspended: ${reason}`
      );

      return data;
    } catch (error) {
      console.error('Error suspending user:', error);
      throw error;
    }
  }

  /**
   * Reactivate user account
   */
  async reactivateUser(userId, adminId) {
    try {
      const { data, error } = await this.client
        .from('users')
        .update({
          status: 'active',
          block_reason: null,
          blocked_by: null,
          blocked_at: null,
        })
        .eq('id', userId)
        .select()
        .single();

      if (error) throw error;

      // Log action
      await this.logAdminAction(
        adminId,
        (await this.getCurrentAdmin())?.email,
        'reactivate_user',
        'user',
        userId,
        data.full_name,
        'User reactivated'
      );

      return data;
    } catch (error) {
      console.error('Error reactivating user:', error);
      throw error;
    }
  }

  /**
   * Force logout user (delete all sessions)
   */
  async forceLogoutUser(userId, adminId) {
    try {
      // Get user details
      const user = await this.getUserById(userId);

      // Log action
      await this.logAdminAction(
        adminId,
        (await this.getCurrentAdmin())?.email,
        'force_logout',
        'user',
        userId,
        user.full_name,
        'User force logged out from all devices'
      );

      // In production, this would invalidate user tokens
      // Implementation depends on your auth system
      return true;
    } catch (error) {
      console.error('Error forcing logout:', error);
      throw error;
    }
  }

  // ========================================
  // RING MANAGEMENT
  // ========================================

  /**
   * Get all rings
   */
  async getAllRings(filter = {}) {
    try {
      let query = this.client.from('rings').select('*, users(*)');

      if (filter.status) {
        query = query.eq('status', filter.status);
      }

      if (filter.user_id) {
        query = query.eq('user_id', filter.user_id);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching rings:', error);
      throw error;
    }
  }

  /**
   * Get ring by ID with full details
   */
  async getRingById(ringId) {
    try {
      const { data, error } = await this.client
        .from('rings')
        .select('*, users(*)')
        .eq('id', ringId)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching ring:', error);
      throw error;
    }
  }

  /**
   * Force unblock ring (override any block)
   */
  async forceUnblockRing(ringId, adminId) {
    try {
      const ring = await this.getRingById(ringId);

      // Update ring status
      const { data, error } = await this.client
        .from('rings')
        .update({
          status: 'active',
          block_history: [
            ...ring.block_history,
            {
              action: 'force_unblock',
              admin_id: adminId,
              timestamp: new Date().toISOString(),
            },
          ],
        })
        .eq('id', ringId)
        .select()
        .single();

      if (error) throw error;

      // Log action
      await this.logAdminAction(
        adminId,
        (await this.getCurrentAdmin())?.email,
        'force_unblock_ring',
        'ring',
        ringId,
        ring.ring_code,
        'Ring force unblocked'
      );

      return data;
    } catch (error) {
      console.error('Error unblocking ring:', error);
      throw error;
    }
  }

  /**
   * Disable ring globally
   */
  async disableRingGlobally(ringId, adminId) {
    try {
      const ring = await this.getRingById(ringId);

      const { data, error } = await this.client
        .from('rings')
        .update({
          status: 'disabled',
          block_history: [
            ...ring.block_history,
            {
              action: 'disable_globally',
              admin_id: adminId,
              timestamp: new Date().toISOString(),
            },
          ],
        })
        .eq('id', ringId)
        .select()
        .single();

      if (error) throw error;

      // Log action
      await this.logAdminAction(
        adminId,
        (await this.getCurrentAdmin())?.email,
        'disable_ring_globally',
        'ring',
        ringId,
        ring.ring_code,
        'Ring disabled globally'
      );

      return data;
    } catch (error) {
      console.error('Error disabling ring:', error);
      throw error;
    }
  }

  /**
   * Mark ring as stolen
   */
  async markRingAsStolen(ringId, adminId) {
    try {
      const ring = await this.getRingById(ringId);

      const { data, error } = await this.client
        .from('rings')
        .update({
          status: 'stolen',
          is_stolen: true,
          block_history: [
            ...ring.block_history,
            {
              action: 'mark_stolen',
              admin_id: adminId,
              timestamp: new Date().toISOString(),
            },
          ],
        })
        .eq('id', ringId)
        .select()
        .single();

      if (error) throw error;

      // Log action
      await this.logAdminAction(
        adminId,
        (await this.getCurrentAdmin())?.email,
        'mark_ring_stolen',
        'ring',
        ringId,
        ring.ring_code,
        'Ring reported as stolen'
      );

      return data;
    } catch (error) {
      console.error('Error marking ring as stolen:', error);
      throw error;
    }
  }

  // ========================================
  // WALLET MANAGEMENT
  // ========================================

  /**
   * Get wallet by user ID
   */
  async getWalletByUserId(userId) {
    try {
      const { data, error } = await this.client
        .from('wallets')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching wallet:', error);
      throw error;
    }
  }

  /**
   * Disable user wallet
   */
  async disableUserWallet(userId, adminId) {
    try {
      const wallet = await this.getWalletByUserId(userId);
      const user = await this.getUserById(userId);

      const { data, error } = await this.client
        .from('wallets')
        .update({ is_enabled: false })
        .eq('user_id', userId)
        .select()
        .single();

      if (error) throw error;

      // Log action
      await this.logAdminAction(
        adminId,
        (await this.getCurrentAdmin())?.email,
        'disable_wallet',
        'wallet',
        wallet.id,
        user.full_name,
        'User wallet disabled'
      );

      return data;
    } catch (error) {
      console.error('Error disabling wallet:', error);
      throw error;
    }
  }

  /**
   * Enable user wallet
   */
  async enableUserWallet(userId, adminId) {
    try {
      const wallet = await this.getWalletByUserId(userId);
      const user = await this.getUserById(userId);

      const { data, error } = await this.client
        .from('wallets')
        .update({ is_enabled: true })
        .eq('user_id', userId)
        .select()
        .single();

      if (error) throw error;

      // Log action
      await this.logAdminAction(
        adminId,
        (await this.getCurrentAdmin())?.email,
        'enable_wallet',
        'wallet',
        wallet.id,
        user.full_name,
        'User wallet enabled'
      );

      return data;
    } catch (error) {
      console.error('Error enabling wallet:', error);
      throw error;
    }
  }

  /**
   * Set transaction limits for wallet
   */
  async setTransactionLimits(userId, dailyLimit, monthlyLimit, adminId) {
    try {
      const wallet = await this.getWalletByUserId(userId);
      const user = await this.getUserById(userId);

      const { data, error } = await this.client
        .from('wallets')
        .update({
          daily_limit: dailyLimit,
          monthly_limit: monthlyLimit,
        })
        .eq('user_id', userId)
        .select()
        .single();

      if (error) throw error;

      // Log action
      await this.logAdminAction(
        adminId,
        (await this.getCurrentAdmin())?.email,
        'set_transaction_limits',
        'wallet',
        wallet.id,
        user.full_name,
        `Transaction limits set: Daily=${dailyLimit}, Monthly=${monthlyLimit}`
      );

      return data;
    } catch (error) {
      console.error('Error setting transaction limits:', error);
      throw error;
    }
  }

  /**
   * Get transaction history for a user
   */
  async getTransactionHistory(userId, limit = 50) {
    try {
      const { data, error } = await this.client
        .from('transactions')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching transaction history:', error);
      throw error;
    }
  }

  // ========================================
  // AUDIT LOGGING
  // ========================================

  /**
   * Log admin action (automatically called by action methods)
   */
  /**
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

  /**
   * Get audit logs with filters
   */
  async getAuditLogs(filter = {}) {
    try {
      let query = this.client.from('user_logs').select('*');

      if (filter.adminId) {
        query = query.eq('user_id', filter.adminId);
      }

      if (filter.actionType) {
        query = query.eq('action', filter.actionType);
      }

      if (filter.startDate) {
        query = query.gte('created_at', filter.startDate);
      }

      if (filter.endDate) {
        query = query.lte('created_at', filter.endDate);
      }

      const { data, error } = await query
        .order('created_at', { ascending: false })
        .limit(filter.limit || 100);

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching audit logs:', error);
      throw error;
    }
  }

  // ========================================
  // DASHBOARD & ANALYTICS
  // ========================================

  /**
   * Get dashboard statistics
   */
  async getDashboardStats() {
    try {
      const { data, error } = await this.client.rpc('get_dashboard_stats');

      if (error) {
        // Fallback if RPC fails
        const stats = await this.calculateDashboardStats();
        return stats;
      }

      return data;
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      const stats = await this.calculateDashboardStats();
      return stats;
    }
  }

  /**
   * Calculate dashboard stats (fallback)
   */
  async calculateDashboardStats() {
    try {
      // Get user counts
      const { data: users } = await this.client.from('users').select('status');

      // Get ring counts
      const { data: rings } = await this.client.from('rings').select('status, is_stolen');

      // Get alerts
      const { data: alerts } = await this.client
        .from('system_alerts')
        .select('*')
        .eq('is_resolved', false);

      return {
        active_users: users?.filter(u => u.status === 'active').length || 0,
        suspended_users: users?.filter(u => u.status === 'suspended').length || 0,
        inactive_users: users?.filter(u => u.status === 'inactive').length || 0,
        active_rings: rings?.filter(r => r.status === 'active').length || 0,
        blocked_rings: rings?.filter(r => r.status !== 'active').length || 0,
        stolen_rings: rings?.filter(r => r.is_stolen).length || 0,
        unresolved_alerts: alerts?.length || 0,
      };
    } catch (error) {
      console.error('Error calculating dashboard stats:', error);
      return {
        active_users: 0,
        suspended_users: 0,
        inactive_users: 0,
        active_rings: 0,
        blocked_rings: 0,
        stolen_rings: 0,
        unresolved_alerts: 0,
      };
    }
  }

  // ========================================
  // REAL-TIME SUBSCRIPTIONS
  // ========================================

  /**
   * Subscribe to audit logs in real-time
   */
  subscribeToAuditLogs(callback) {
    return this.client
      .channel('audit_logs')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'audit_logs' },
        payload => {
          callback(payload.new);
        }
      )
      .subscribe();
  }

  /**
   * Subscribe to user changes
   */
  subscribeToUsers(callback) {
    return this.client
      .channel('users')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'users',
        },
        payload => {
          callback(payload);
        }
      )
      .subscribe();
  }

  /**
   * Subscribe to ring status changes
   */
  subscribeToRings(callback) {
    return this.client
      .channel('rings')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'rings',
        },
        payload => {
          callback(payload);
        }
      )
      .subscribe();
  }

  /**
   * Unsubscribe from channel
   */
  unsubscribe(channel) {
    return this.client.removeChannel(channel);
  }
}

// Export singleton instance
export default new SupabaseDatabase();
