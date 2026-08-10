// Helper functions for admin app
import { theme } from '../theme/colors';

export const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString();
};

export const formatDateTime = (dateString) => {
  return new Date(dateString).toLocaleString();
};

export const formatTime = (dateString) => {
  return new Date(dateString).toLocaleTimeString();
};

export const maskEmail = (email) => {
  if (!email) return '';
  const [name, domain] = email.split('@');
  return `${name.substring(0, 2)}***@${domain}`;
};

export const maskPhoneNumber = (phone) => {
  if (!phone) return '';
  return `***-***-${phone.slice(-4)}`;
};

export const getStatusColor = (status) => {
  const colors = {
    active: theme.colors.success,
    inactive: theme.colors.inactive,
    suspended: theme.colors.error,
    temporarily_blocked: theme.colors.warning,
    permanently_blocked: theme.colors.blocked,
    disabled: theme.colors.inactive,
    enabled: theme.colors.success,
    stolen: theme.colors.blocked_admin,
  };
  return colors[status] || theme.colors.info;
};

export const truncateString = (str, length = 20) => {
  if (str.length <= length) return str;
  return str.substring(0, length) + '...';
};

export const formatCurrency = (amount) => {
  return `$${parseFloat(amount).toFixed(2)}`;
};

export const getActionIcon = (action) => {
  const icons = {
    user_suspended: '🔒',
    user_reactivated: '🔓',
    ring_force_unblocked: '✨',
    wallet_disabled: '💳❌',
    wallet_enabled: '💳✓',
    transaction_limit_updated: '💰',
    force_logout: '👤❌',
    ring_marked_stolen: '⚠️',
    ring_disabled_globally: '🛑',
  };
  return icons[action] || '•';
};
