// Constants for the admin app

export const ADMIN_PERMISSIONS = {
  USER_READ: 'user:read',
  USER_WRITE: 'user:write',
  USER_SUSPEND: 'user:suspend',
  RING_READ: 'ring:read',
  RING_WRITE: 'ring:write',
  RING_OVERRIDE: 'ring:override',
  WALLET_READ: 'wallet:read',
  WALLET_WRITE: 'wallet:write',
  LOGS_READ: 'logs:read',
};

export const USER_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  SUSPENDED: 'suspended',
};

export const RING_STATUS = {
  ACTIVE: 'active',
  TEMPORARILY_BLOCKED: 'temporarily_blocked',
  PERMANENTLY_BLOCKED: 'permanently_blocked',
  DISABLED: 'disabled',
  STOLEN: 'stolen',
};

export const WALLET_STATUS = {
  ENABLED: 'enabled',
  DISABLED: 'disabled',
};

export const ADMIN_ACTIONS = {
  USER_SUSPENDED: 'user_suspended',
  USER_REACTIVATED: 'user_reactivated',
  RING_FORCE_UNBLOCKED: 'ring_force_unblocked',
  WALLET_DISABLED: 'wallet_disabled',
  WALLET_ENABLED: 'wallet_enabled',
  TRANSACTION_LIMIT_UPDATED: 'transaction_limit_updated',
  FORCE_LOGOUT: 'force_logout',
  RING_MARKED_STOLEN: 'ring_marked_stolen',
  RING_DISABLED_GLOBALLY: 'ring_disabled_globally',
};

export const DEFAULT_TRANSACTION_LIMITS = {
  DAILY: 500,
  MONTHLY: 5000,
};

export const API_TIMEOUTS = {
  SHORT: 5000,
  MEDIUM: 10000,
  LONG: 30000,
};

export const MOCK_ADMIN_ACCOUNTS = [
  {
    email: 'admin@cosmicattire.com',
    password: 'AdminPass@2025',
  },
  {
    email: 'admin@cosmic.io',
    password: 'SecureAdmin#123',
  },
];
