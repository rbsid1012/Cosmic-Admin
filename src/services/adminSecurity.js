// Admin Action Security Service
// Handles password re-authentication and OTP verification for critical admin actions

import { apiClient } from './api';

class AdminSecurityService {
  constructor() {
    this.pendingAction = null;
    this.otpExpiry = 5 * 60 * 1000; // 5 minutes
  }

  /**
   * Request OTP for admin action
   * @param {string} adminEmail - Admin's registered email
   * @param {string} actionType - Type of action (block_user, unblock_user, disable_payment, etc.)
   * @returns {Promise<object>} - OTP request result
   */
  async requestOTP(adminEmail, actionType) {
    try {
      // In production, this will call the backend to send OTP via email
      const response = await apiClient.requestAdminOTP(adminEmail, actionType);
      return {
        success: true,
        message: `OTP sent to ${adminEmail}`,
        expiresIn: this.otpExpiry,
      };
    } catch (error) {
      console.error('Failed to request OTP:', error);
      return {
        success: false,
        message: 'Failed to send OTP. Please try again.',
      };
    }
  }

  /**
   * Verify admin password
   * @param {string} password - Admin password
   * @returns {Promise<boolean>} - Verification result
   */
  async verifyPassword(password) {
    try {
      const response = await apiClient.verifyAdminPassword(password);
      return response.success;
    } catch (error) {
      console.error('Password verification failed:', error);
      return false;
    }
  }

  /**
   * Verify OTP code
   * @param {string} otp - 6-digit OTP code
   * @param {string} adminEmail - Admin email
   * @returns {Promise<boolean>} - Verification result
   */
  async verifyOTP(otp, adminEmail) {
    try {
      const response = await apiClient.verifyAdminOTP(otp, adminEmail);
      return response.success;
    } catch (error) {
      console.error('OTP verification failed:', error);
      return false;
    }
  }

  /**
   * Complete admin action with full authentication
   * @param {object} params - Action parameters
   * @param {string} params.actionType - Type of action
   * @param {string} params.adminEmail - Admin email
   * @param {string} params.password - Admin password
   * @param {string} params.otp - OTP code
   * @param {object} params.actionData - Additional action data
   * @returns {Promise<object>} - Action result
   */
  async executeSecureAction({ actionType, adminEmail, password, otp, actionData }) {
    try {
      // Step 1: Verify password
      const passwordValid = await this.verifyPassword(password);
      if (!passwordValid) {
        return {
          success: false,
          message: 'Invalid admin password',
        };
      }

      // Step 2: Verify OTP
      const otpValid = await this.verifyOTP(otp, adminEmail);
      if (!otpValid) {
        return {
          success: false,
          message: 'Invalid or expired OTP',
        };
      }

      // Step 3: Execute the action
      let result;
      switch (actionType) {
        case 'block_user':
          result = await apiClient.blockUser(actionData.userId);
          break;
        case 'unblock_user':
          result = await apiClient.unblockUser(actionData.userId);
          break;
        case 'disable_payment':
          result = await apiClient.disableUserPayment(actionData.userId);
          break;
        case 'enable_payment':
          result = await apiClient.enableUserPayment(actionData.userId);
          break;
        case 'block_ring_temp':
          result = await apiClient.blockRingTemporary(actionData.ringId);
          break;
        case 'block_ring_perm':
          result = await apiClient.blockRingPermanent(actionData.ringId);
          break;
        case 'unblock_ring_force':
          result = await apiClient.forceUnblockRing(actionData.ringId);
          break;
        default:
          return {
            success: false,
            message: 'Unknown action type',
          };
      }

      return {
        success: true,
        message: 'Action completed successfully',
        data: result.data,
      };
    } catch (error) {
      console.error('Secure action failed:', error);
      return {
        success: false,
        message: error.message || 'Action failed. Please try again.',
      };
    }
  }

  /**
   * Get action display name for UI
   * @param {string} actionType - Action type
   * @returns {string} - Display name
   */
  getActionDisplayName(actionType) {
    const actionNames = {
      block_user: 'Block User Account',
      unblock_user: 'Unblock User Account',
      disable_payment: 'Disable User Payments',
      enable_payment: 'Enable User Payments',
      block_ring_temp: 'Temporarily Block Ring',
      block_ring_perm: 'Permanently Block Ring',
      unblock_ring_force: 'Force Unblock Ring (Admin Override)',
    };
    return actionNames[actionType] || actionType;
  }

  /**
   * Validate action requires security check
   * @param {string} actionType - Action type
   * @returns {boolean} - Whether action requires security check
   */
  requiresSecurityCheck(actionType) {
    const criticalActions = [
      'block_user',
      'unblock_user',
      'disable_payment',
      'enable_payment',
      'block_ring_temp',
      'block_ring_perm',
      'unblock_ring_force',
    ];
    return criticalActions.includes(actionType);
  }
}

export const adminSecurityService = new AdminSecurityService();
