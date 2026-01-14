// Helper functions for admin app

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
    active: '#10b981',
    inactive: '#6b7280',
    suspended: '#ef4444',
    temporarily_blocked: '#f59e0b',
    permanently_blocked: '#ef4444',
    disabled: '#6b7280',
    enabled: '#10b981',
    stolen: '#dc2626',
  };
  return colors[status] || '#3b82f6';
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
