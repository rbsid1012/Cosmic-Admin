// Mock API Service for COSMIC ATTIRE Admin
// All responses are mocked for demonstration
// Replace with actual Axios calls when backend is ready

import axios from 'axios';

// Configure for demonstration - replace with real backend URL
const API_BASE_URL = 'https://api.cosmicattire.com/admin'; // This will be replaced

class APIClient {
  constructor() {
    this.client = null;
    this.mockDelay = 500; // Simulate network delay
  }

  delay = (ms = this.mockDelay) => new Promise(resolve => setTimeout(resolve, ms));

  // ============================================
  // USERS ENDPOINTS
  // ============================================

  getAllUsers = async () => {
    await this.delay();
    return {
      status: 'success',
      data: [
        {
          id: 'user_001',
          email: 'sarah.johnson@email.com',
          name: 'Sarah Johnson',
          status: 'active',
          phoneNumber: '+1-555-0101',
          registeredAt: '2024-06-15T10:30:00Z',
          lastLogin: '2025-01-13T14:22:00Z',
          ring: {
            id: 'ring_001',
            model: 'COSMIC Ring Pro',
            serialNumber: 'CR-2024-001',
            status: 'active',
            blockedBy: null,
          },
          wallet: {
            status: 'enabled',
            balance: 1250.50,
            dailyLimit: 500,
            monthlyLimit: 5000,
            transactions: 24,
          },
        },
        {
          id: 'user_002',
          email: 'michael.chen@email.com',
          name: 'Michael Chen',
          status: 'suspended',
          phoneNumber: '+1-555-0102',
          registeredAt: '2024-07-20T09:15:00Z',
          lastLogin: '2025-01-10T11:00:00Z',
          ring: {
            id: 'ring_002',
            model: 'COSMIC Ring Standard',
            serialNumber: 'CR-2024-002',
            status: 'temporarily_blocked',
            blockedBy: 'USER',
          },
          wallet: {
            status: 'enabled',
            balance: 320.25,
            dailyLimit: 500,
            monthlyLimit: 5000,
            transactions: 8,
          },
        },
        {
          id: 'user_003',
          email: 'emma.wilson@email.com',
          name: 'Emma Wilson',
          status: 'active',
          phoneNumber: '+1-555-0103',
          registeredAt: '2024-08-05T14:45:00Z',
          lastLogin: '2025-01-14T09:30:00Z',
          ring: {
            id: 'ring_003',
            model: 'COSMIC Ring Lite',
            serialNumber: 'CR-2024-003',
            status: 'permanently_blocked',
            blockedBy: 'ADMIN',
          },
          wallet: {
            status: 'disabled',
            balance: 0,
            dailyLimit: 0,
            monthlyLimit: 0,
            transactions: 0,
          },
        },
        {
          id: 'user_004',
          email: 'david.martinez@email.com',
          name: 'David Martinez',
          status: 'active',
          phoneNumber: '+1-555-0104',
          registeredAt: '2024-09-12T11:20:00Z',
          lastLogin: '2025-01-12T16:45:00Z',
          ring: {
            id: 'ring_004',
            model: 'COSMIC Ring Pro Max',
            serialNumber: 'CR-2024-004',
            status: 'active',
            blockedBy: null,
          },
          wallet: {
            status: 'enabled',
            balance: 2150.75,
            dailyLimit: 1000,
            monthlyLimit: 10000,
            transactions: 156,
          },
        },
        {
          id: 'user_005',
          email: 'lisa.anderson@email.com',
          name: 'Lisa Anderson',
          status: 'inactive',
          phoneNumber: '+1-555-0105',
          registeredAt: '2024-10-01T13:00:00Z',
          lastLogin: '2024-12-20T10:15:00Z',
          ring: {
            id: 'ring_005',
            model: 'COSMIC Ring Standard',
            serialNumber: 'CR-2024-005',
            status: 'active',
            blockedBy: null,
          },
          wallet: {
            status: 'enabled',
            balance: 450.00,
            dailyLimit: 500,
            monthlyLimit: 5000,
            transactions: 12,
          },
        },
      ],
    };
  };

  getUserById = async (userId) => {
    await this.delay();
    // Return a single user with extended details
    return {
      status: 'success',
      data: {
        id: userId,
        email: 'user@example.com',
        name: 'User Name',
        status: 'active',
        phoneNumber: '+1-555-0000',
        registeredAt: '2024-06-15T10:30:00Z',
        lastLogin: '2025-01-13T14:22:00Z',
        createdAt: '2024-06-15T10:30:00Z',
        updatedAt: '2025-01-13T14:22:00Z',
        ring: {
          id: 'ring_001',
          model: 'COSMIC Ring Pro',
          serialNumber: 'CR-2024-001',
          status: 'active',
          blockedBy: null,
          battery: 85,
          lastSync: '2025-01-14T08:00:00Z',
        },
        wallet: {
          status: 'enabled',
          balance: 1250.50,
          dailyLimit: 500,
          monthlyLimit: 5000,
          spent_today: 120.50,
          spent_month: 2340.75,
          transactions: 24,
        },
        metadata: {
          source: 'mobile_app',
          lastActivity: 'payment_transaction',
          activityLevel: 'high',
        },
      },
    };
  };

  suspendUser = async (userId) => {
    await this.delay(800);
    return {
      status: 'success',
      message: `User ${userId} has been suspended`,
      data: { userId, action: 'suspended', timestamp: new Date().toISOString() },
    };
  };

  reactivateUser = async (userId) => {
    await this.delay(800);
    return {
      status: 'success',
      message: `User ${userId} has been reactivated`,
      data: { userId, action: 'reactivated', timestamp: new Date().toISOString() },
    };
  };

  forceLogoutUser = async (userId) => {
    await this.delay(600);
    return {
      status: 'success',
      message: `User ${userId} has been logged out from all devices`,
      data: { userId, action: 'force_logout', timestamp: new Date().toISOString() },
    };
  };

  // ============================================
  // RINGS ENDPOINTS
  // ============================================

  getRingById = async (ringId) => {
    await this.delay();
    return {
      status: 'success',
      data: {
        id: ringId,
        model: 'COSMIC Ring Pro',
        serialNumber: 'CR-2024-001',
        firmwareVersion: '2.1.4',
        status: 'active',
        blockedBy: null,
        owner: {
          id: 'user_001',
          name: 'Sarah Johnson',
          email: 'sarah.johnson@email.com',
        },
        battery: 85,
        lastSync: '2025-01-14T08:00:00Z',
        pairingDate: '2024-06-15T10:30:00Z',
        blockHistory: [
          {
            timestamp: '2024-12-01T10:00:00Z',
            action: 'blocked',
            by: 'USER',
            reason: 'Lost ring - temporary block',
            duration: 24,
          },
          {
            timestamp: '2024-12-02T10:00:00Z',
            action: 'unblocked',
            by: 'USER',
            reason: 'Found ring',
            duration: null,
          },
        ],
        capabilities: {
          nfc: true,
          ble: true,
          payments: true,
          healthTracking: true,
        },
      },
    };
  };

  forceUnblockRing = async (ringId) => {
    await this.delay(900);
    return {
      status: 'success',
      message: `Ring ${ringId} has been force unblocked`,
      data: {
        ringId,
        action: 'force_unblock',
        previousStatus: 'permanently_blocked',
        newStatus: 'active',
        timestamp: new Date().toISOString(),
      },
    };
  };

  disableRingGlobally = async (ringId, reason) => {
    await this.delay(900);
    return {
      status: 'success',
      message: `Ring ${ringId} has been disabled globally`,
      data: {
        ringId,
        action: 'disable_globally',
        reason,
        status: 'disabled',
        timestamp: new Date().toISOString(),
      },
    };
  };

  markRingAsStolen = async (ringId) => {
    await this.delay(900);
    return {
      status: 'success',
      message: `Ring ${ringId} has been marked as stolen`,
      data: {
        ringId,
        action: 'mark_stolen',
        status: 'stolen',
        timestamp: new Date().toISOString(),
      },
    };
  };

  // ============================================
  // WALLET ENDPOINTS
  // ============================================

  disableUserWallet = async (userId) => {
    await this.delay(700);
    return {
      status: 'success',
      message: `Wallet for user ${userId} has been disabled`,
      data: {
        userId,
        action: 'wallet_disabled',
        timestamp: new Date().toISOString(),
      },
    };
  };

  enableUserWallet = async (userId) => {
    await this.delay(700);
    return {
      status: 'success',
      message: `Wallet for user ${userId} has been enabled`,
      data: {
        userId,
        action: 'wallet_enabled',
        timestamp: new Date().toISOString(),
      },
    };
  };

  setTransactionLimit = async (userId, limitType, amount) => {
    await this.delay(700);
    return {
      status: 'success',
      message: `${limitType} limit for user ${userId} set to $${amount}`,
      data: {
        userId,
        action: 'limit_updated',
        limitType, // 'daily' or 'monthly'
        amount,
        timestamp: new Date().toISOString(),
      },
    };
  };

  getTransactionHistory = async (userId, limit = 50) => {
    await this.delay();
    return {
      status: 'success',
      data: [
        {
          id: 'txn_001',
          userId,
          type: 'payment',
          amount: 25.50,
          merchant: 'Coffee Shop',
          timestamp: '2025-01-14T10:30:00Z',
          status: 'completed',
        },
        {
          id: 'txn_002',
          userId,
          type: 'payment',
          amount: 15.75,
          merchant: 'Grocery Store',
          timestamp: '2025-01-14T09:15:00Z',
          status: 'completed',
        },
        {
          id: 'txn_003',
          userId,
          type: 'transfer',
          amount: 50.00,
          merchant: 'Bank Transfer',
          timestamp: '2025-01-13T15:45:00Z',
          status: 'completed',
        },
      ],
    };
  };

  // ============================================
  // DASHBOARD ENDPOINTS
  // ============================================

  getDashboardStats = async () => {
    await this.delay();
    return {
      status: 'success',
      data: {
        users: {
          total: 1250,
          active: 1045,
          suspended: 45,
          inactive: 160,
        },
        rings: {
          total: 1250,
          active: 1180,
          temporarily_blocked: 35,
          permanently_blocked: 20,
          stolen: 15,
        },
        payments: {
          enabled: 1200,
          disabled: 50,
        },
        alerts: {
          high: 3,
          medium: 12,
          low: 28,
        },
        lastUpdated: new Date().toISOString(),
      },
    };
  };

  // ============================================
  // AUDIT LOGS ENDPOINTS
  // ============================================

  getAuditLogs = async (filters = {}) => {
    await this.delay();
    const logs = [
      {
        id: 'log_001',
        adminId: 'admin_001',
        adminEmail: 'admin@cosmicattire.com',
        action: 'user_suspended',
        target: 'user_003',
        targetName: 'Emma Wilson',
        details: 'Suspended due to suspicious activity',
        timestamp: '2025-01-14T14:30:00Z',
        status: 'completed',
      },
      {
        id: 'log_002',
        adminId: 'admin_001',
        adminEmail: 'admin@cosmicattire.com',
        action: 'ring_force_unblocked',
        target: 'ring_003',
        targetName: 'COSMIC Ring Lite (CR-2024-003)',
        details: 'Force unblocked after admin review',
        timestamp: '2025-01-14T13:15:00Z',
        status: 'completed',
      },
      {
        id: 'log_003',
        adminId: 'admin_001',
        adminEmail: 'admin@cosmicattire.com',
        action: 'wallet_disabled',
        target: 'user_003',
        targetName: 'Emma Wilson',
        details: 'Wallet disabled pending verification',
        timestamp: '2025-01-14T12:45:00Z',
        status: 'completed',
      },
      {
        id: 'log_004',
        adminId: 'admin_001',
        adminEmail: 'admin@cosmicattire.com',
        action: 'transaction_limit_updated',
        target: 'user_001',
        targetName: 'Sarah Johnson',
        details: 'Daily limit changed from $500 to $750',
        timestamp: '2025-01-14T11:20:00Z',
        status: 'completed',
      },
      {
        id: 'log_005',
        adminId: 'admin_001',
        adminEmail: 'admin@cosmicattire.com',
        action: 'force_logout',
        target: 'user_002',
        targetName: 'Michael Chen',
        details: 'Forced logout from all devices',
        timestamp: '2025-01-14T10:00:00Z',
        status: 'completed',
      },
      {
        id: 'log_006',
        adminId: 'admin_001',
        adminEmail: 'admin@cosmicattire.com',
        action: 'ring_marked_stolen',
        target: 'ring_005',
        targetName: 'COSMIC Ring Standard (CR-2024-005)',
        details: 'Marked as stolen - user reported theft',
        timestamp: '2025-01-13T16:30:00Z',
        status: 'completed',
      },
    ];

    return {
      status: 'success',
      data: logs,
      total: logs.length,
    };
  };

  logAdminAction = async (action, targetId, targetType, details) => {
    // This would be called internally to log actions
    await this.delay(300);
    return {
      status: 'success',
      data: {
        logId: 'log_' + Date.now(),
        action,
        targetId,
        targetType,
        details,
        timestamp: new Date().toISOString(),
      },
    };
  };

  // ============================================
  // RINGS MANAGEMENT ENDPOINTS
  // ============================================

  getAllRings = async () => {
    await this.delay();
    return {
      status: 'success',
      data: [
        {
          id: 'ring_001',
          serialNumber: 'CR-2024-001',
          model: 'COSMIC Ring Pro',
          status: 'active',
          userId: 'user_001',
          userName: 'Sarah Johnson',
          userEmail: 'sarah.johnson@email.com',
          pairedAt: '2024-06-15T10:30:00Z',
          lastSync: '2025-01-14T14:22:00Z',
          blockedBy: null,
        },
        {
          id: 'ring_002',
          serialNumber: 'CR-2024-002',
          model: 'COSMIC Ring Standard',
          status: 'temporarily_blocked',
          userId: 'user_002',
          userName: 'Michael Chen',
          userEmail: 'michael.chen@email.com',
          pairedAt: '2024-07-20T09:15:00Z',
          lastSync: '2025-01-10T11:00:00Z',
          blockedBy: 'USER',
        },
        {
          id: 'ring_003',
          serialNumber: 'CR-2024-003',
          model: 'COSMIC Ring Lite',
          status: 'permanently_blocked',
          userId: 'user_003',
          userName: 'Emma Wilson',
          userEmail: 'emma.wilson@email.com',
          pairedAt: '2024-08-05T14:45:00Z',
          lastSync: '2025-01-05T09:30:00Z',
          blockedBy: 'ADMIN',
        },
        {
          id: 'ring_004',
          serialNumber: 'CR-2024-004',
          model: 'COSMIC Ring Pro',
          status: 'active',
          userId: 'user_004',
          userName: 'David Martinez',
          userEmail: 'david.martinez@email.com',
          pairedAt: '2024-09-10T11:20:00Z',
          lastSync: '2025-01-14T10:15:00Z',
          blockedBy: null,
        },
        {
          id: 'ring_005',
          serialNumber: 'CR-2024-005',
          model: 'COSMIC Ring Standard',
          status: 'stolen',
          userId: 'user_005',
          userName: 'Lisa Anderson',
          userEmail: 'lisa.anderson@email.com',
          pairedAt: '2024-10-01T13:00:00Z',
          lastSync: '2025-01-12T16:30:00Z',
          blockedBy: 'ADMIN',
        },
      ],
    };
  };

  blockRingTemporary = async (ringId) => {
    await this.delay();
    return {
      status: 'success',
      message: 'Ring temporarily blocked',
      data: {
        ringId,
        status: 'temporarily_blocked',
        blockedBy: 'ADMIN',
        blockedAt: new Date().toISOString(),
      },
    };
  };

  blockRingPermanent = async (ringId) => {
    await this.delay();
    return {
      status: 'success',
      message: 'Ring permanently blocked',
      data: {
        ringId,
        status: 'permanently_blocked',
        blockedBy: 'ADMIN',
        blockedAt: new Date().toISOString(),
      },
    };
  };

  forceUnblockRing = async (ringId) => {
    await this.delay();
    return {
      status: 'success',
      message: 'Ring force unblocked (admin override)',
      data: {
        ringId,
        status: 'active',
        blockedBy: null,
        unblockedAt: new Date().toISOString(),
      },
    };
  };

  // ============================================
  // USER MANAGEMENT ENDPOINTS
  // ============================================

  blockUser = async (userId) => {
    await this.delay();
    return {
      status: 'success',
      message: 'User account blocked',
      data: {
        userId,
        status: 'suspended',
        blockedAt: new Date().toISOString(),
      },
    };
  };

  unblockUser = async (userId) => {
    await this.delay();
    return {
      status: 'success',
      message: 'User account unblocked',
      data: {
        userId,
        status: 'active',
        unblockedAt: new Date().toISOString(),
      },
    };
  };

  disableUserPayment = async (userId) => {
    await this.delay();
    return {
      status: 'success',
      message: 'User payment disabled',
      data: {
        userId,
        walletStatus: 'disabled',
        disabledAt: new Date().toISOString(),
      },
    };
  };

  enableUserPayment = async (userId) => {
    await this.delay();
    return {
      status: 'success',
      message: 'User payment enabled',
      data: {
        userId,
        walletStatus: 'enabled',
        enabledAt: new Date().toISOString(),
      },
    };
  };

  // ============================================
  // ADMIN SECURITY ENDPOINTS
  // ============================================

  verifyAdminPassword = async (password) => {
    await this.delay(800);
    // Mock verification - in production this would verify against backend
    // For demo purposes, accept any password with length > 6
    return {
      success: password.length >= 6,
      message: password.length >= 6 ? 'Password verified' : 'Invalid password',
    };
  };

  requestAdminOTP = async (adminEmail, actionType) => {
    await this.delay(1000);
    // Mock OTP generation - in production this would send email via backend
    const mockOTP = Math.floor(100000 + Math.random() * 900000).toString();
    console.log(`[MOCK OTP] Sent to ${adminEmail}: ${mockOTP} for ${actionType}`);
    
    return {
      success: true,
      message: `OTP sent to ${adminEmail}`,
      // In production, OTP would NOT be returned to client
      // This is only for demo purposes
      mockOTP: mockOTP,
    };
  };

  verifyAdminOTP = async (otp, adminEmail) => {
    await this.delay(800);
    // Mock OTP verification - in production this would verify against backend
    // For demo purposes, accept OTP with 6 digits
    return {
      success: otp.length === 6 && /^\d+$/.test(otp),
      message: otp.length === 6 ? 'OTP verified' : 'Invalid OTP',
    };
  };

  // ============================================
  // IAM (IDENTITY & ACCESS MANAGEMENT) ENDPOINTS
  // ============================================

  getSubAdmins = async () => {
    await this.delay();
    return {
      status: 'success',
      data: [
        {
          id: 'sub_admin_001',
          name: 'John Manager',
          full_name: 'John Manager',
          email: 'john.manager@email.com',
          role: 'SUB_ADMIN',
          status: 'active',
        },
        {
          id: 'sub_admin_002',
          name: 'Emma Supervisor',
          full_name: 'Emma Supervisor',
          email: 'emma.supervisor@email.com',
          role: 'SUB_ADMIN',
          status: 'active',
        },
      ],
    };
  };

  createSubAdmin = async (subAdminData) => {
    await this.delay(800);
    // In production: Create user in Supabase Auth and set role in profiles table
    // Send email with temporary password and force reset on first login
    const { full_name, email, role } = subAdminData;

    if (!full_name || !email || role !== 'SUB_ADMIN') {
      return {
        status: 'error',
        message: 'Invalid sub-admin data',
      };
    }

    return {
      status: 'success',
      message: 'Sub-admin created successfully',
      data: {
        id: `sub_admin_${Date.now()}`,
        name: full_name,
        full_name,
        email,
        role: 'SUB_ADMIN',
        status: 'active',
      },
    };
  };

  getAdminPermissions = async (userId) => {
    await this.delay();
    // In production: Fetch from admin_permissions table linked by user_id
    if (!userId) {
      return {
        status: 'error',
        message: 'User ID required',
      };
    }

    return {
      status: 'success',
      data: {
        user: {
          id: userId,
          name: 'Sub-Admin User',
          full_name: 'Sub-Admin User',
          email: 'subadmin@email.com',
        },
        permissions: {
          can_view_users: true,
          can_view_logs: true,
          can_manage_rings: false,
          can_block_ring: false,
          can_unblock_ring: false,
          can_view_payments: true,
        },
      },
    };
  };

  updateAdminPermissions = async (userId, permissions) => {
    await this.delay(600);
    // In production: Update admin_permissions table with new permissions
    if (!userId || !permissions) {
      return {
        status: 'error',
        message: 'Invalid permission data',
      };
    }

    return {
      status: 'success',
      message: 'Permissions updated successfully',
      data: {
        userId,
        permissions,
      },
    };
  };}

export const apiClient = new APIClient();