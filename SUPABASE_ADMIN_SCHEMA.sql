-- ========================================
-- COSMIC ATTIRE ADMIN APP - SUPABASE DATABASE SCHEMA
-- ========================================
-- Complete SQL for Admin App Database Setup
-- Run this entire script in Supabase SQL Editor
-- ========================================

-- 1. ENABLE EXTENSIONS
-- ========================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. CREATE ADMIN PROFILES TABLE
-- ========================================
CREATE TABLE IF NOT EXISTS admin_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('SUPER_ADMIN', 'CO_ADMIN', 'SUB_ADMIN')) DEFAULT 'SUB_ADMIN',
    department TEXT,
    phone_number TEXT,
    is_active BOOLEAN DEFAULT true,
    last_login_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. CREATE USERS TABLE (App Users - managed by admin)
-- ========================================
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    phone_number TEXT,
    status TEXT NOT NULL CHECK (status IN ('active', 'suspended', 'inactive')) DEFAULT 'active',
    registration_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_seen_at TIMESTAMP WITH TIME ZONE,
    is_blocked BOOLEAN DEFAULT false,
    block_reason TEXT,
    blocked_by UUID REFERENCES admin_profiles(id),
    blocked_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. CREATE RINGS TABLE
-- ========================================
CREATE TABLE IF NOT EXISTS rings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    ring_code TEXT NOT NULL UNIQUE,
    model TEXT NOT NULL,
    serial_number TEXT NOT NULL UNIQUE,
    firmware_version TEXT,
    battery_level INTEGER CHECK (battery_level BETWEEN 0 AND 100),
    last_sync_at TIMESTAMP WITH TIME ZONE,
    status TEXT NOT NULL CHECK (status IN ('active', 'temporarily_blocked', 'permanently_blocked', 'disabled', 'stolen')) DEFAULT 'active',
    is_stolen BOOLEAN DEFAULT false,
    block_history JSONB DEFAULT '[]'::jsonb,
    pairing_history JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. CREATE WALLETS TABLE
-- ========================================
CREATE TABLE IF NOT EXISTS wallets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    balance DECIMAL(15, 2) DEFAULT 0.00,
    currency TEXT DEFAULT 'USD',
    is_enabled BOOLEAN DEFAULT true,
    daily_limit DECIMAL(15, 2),
    monthly_limit DECIMAL(15, 2),
    daily_spent DECIMAL(15, 2) DEFAULT 0.00,
    monthly_spent DECIMAL(15, 2) DEFAULT 0.00,
    last_reset_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. CREATE TRANSACTIONS TABLE
-- ========================================
CREATE TABLE IF NOT EXISTS transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wallet_id UUID NOT NULL REFERENCES wallets(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    ring_id UUID REFERENCES rings(id) ON DELETE SET NULL,
    amount DECIMAL(15, 2) NOT NULL,
    currency TEXT DEFAULT 'USD',
    transaction_type TEXT NOT NULL CHECK (transaction_type IN ('payment', 'refund', 'adjustment', 'transfer')) DEFAULT 'payment',
    status TEXT NOT NULL CHECK (status IN ('completed', 'pending', 'failed')) DEFAULT 'completed',
    description TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. CREATE AUDIT LOGS TABLE (Immutable)
-- ========================================
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID NOT NULL REFERENCES admin_profiles(id) ON DELETE RESTRICT,
    admin_email TEXT NOT NULL,
    action_type TEXT NOT NULL,
    target_type TEXT NOT NULL CHECK (target_type IN ('user', 'ring', 'wallet', 'admin', 'system')),
    target_id UUID,
    target_name TEXT,
    description TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('completed', 'failed')) DEFAULT 'completed',
    error_message TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Make audit logs immutable
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "No delete on audit logs" ON audit_logs AS (DELETE) USING (false);
CREATE POLICY "No update on audit logs" ON audit_logs AS (UPDATE) USING (false);

-- 8. CREATE SYSTEM ALERTS TABLE
-- ========================================
CREATE TABLE IF NOT EXISTS system_alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high')) DEFAULT 'medium',
    alert_type TEXT NOT NULL,
    is_resolved BOOLEAN DEFAULT false,
    resolved_by UUID REFERENCES admin_profiles(id),
    resolved_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 9. CREATE ADMIN SESSIONS TABLE
-- ========================================
CREATE TABLE IF NOT EXISTS admin_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES admin_profiles(id) ON DELETE CASCADE,
    token TEXT NOT NULL UNIQUE,
    ip_address INET,
    user_agent TEXT,
    is_active BOOLEAN DEFAULT true,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 10. CREATE BLOCK REASONS TABLE
-- ========================================
CREATE TABLE IF NOT EXISTS block_reasons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT NOT NULL UNIQUE,
    description TEXT NOT NULL,
    requires_justification BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ========================================
-- INDEXES FOR PERFORMANCE
-- ========================================

-- Admin Profiles Indexes
CREATE INDEX idx_admin_profiles_user_id ON admin_profiles(user_id);
CREATE INDEX idx_admin_profiles_role ON admin_profiles(role);
CREATE INDEX idx_admin_profiles_is_active ON admin_profiles(is_active);

-- Users Indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_users_is_blocked ON users(is_blocked);
CREATE INDEX idx_users_created_at ON users(created_at DESC);

-- Rings Indexes
CREATE INDEX idx_rings_user_id ON rings(user_id);
CREATE INDEX idx_rings_status ON rings(status);
CREATE INDEX idx_rings_ring_code ON rings(ring_code);
CREATE INDEX idx_rings_serial_number ON rings(serial_number);

-- Wallets Indexes
CREATE INDEX idx_wallets_user_id ON wallets(user_id);
CREATE INDEX idx_wallets_is_enabled ON wallets(is_enabled);

-- Transactions Indexes
CREATE INDEX idx_transactions_wallet_id ON transactions(wallet_id);
CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_transactions_created_at ON transactions(created_at DESC);
CREATE INDEX idx_transactions_status ON transactions(status);

-- Audit Logs Indexes
CREATE INDEX idx_audit_logs_admin_id ON audit_logs(admin_id);
CREATE INDEX idx_audit_logs_target_type ON audit_logs(target_type);
CREATE INDEX idx_audit_logs_target_id ON audit_logs(target_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at DESC);
CREATE INDEX idx_audit_logs_action_type ON audit_logs(action_type);

-- System Alerts Indexes
CREATE INDEX idx_system_alerts_severity ON system_alerts(severity);
CREATE INDEX idx_system_alerts_is_resolved ON system_alerts(is_resolved);

-- Admin Sessions Indexes
CREATE INDEX idx_admin_sessions_user_id ON admin_sessions(user_id);
CREATE INDEX idx_admin_sessions_is_active ON admin_sessions(is_active);
CREATE INDEX idx_admin_sessions_expires_at ON admin_sessions(expires_at);

-- ========================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ========================================

-- Enable RLS on all tables
ALTER TABLE admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE rings ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE block_reasons ENABLE ROW LEVEL SECURITY;

-- ADMIN PROFILES POLICIES
-- Super Admins can see all, others see only themselves
CREATE POLICY "Admins view their own profile" ON admin_profiles
FOR SELECT TO authenticated
USING (
    user_id = auth.uid() OR
    (SELECT role FROM admin_profiles WHERE user_id = auth.uid()) = 'SUPER_ADMIN'
);

CREATE POLICY "Only Super Admin can insert admin profiles" ON admin_profiles
FOR INSERT TO authenticated
WITH CHECK (
    (SELECT role FROM admin_profiles WHERE user_id = auth.uid()) = 'SUPER_ADMIN'
);

-- USERS POLICIES
-- All authenticated admins can view users
CREATE POLICY "Admins can view all users" ON users
FOR SELECT TO authenticated
USING (
    EXISTS (SELECT 1 FROM admin_profiles WHERE user_id = auth.uid())
);

CREATE POLICY "Admins can update users" ON users
FOR UPDATE TO authenticated
USING (
    EXISTS (SELECT 1 FROM admin_profiles WHERE user_id = auth.uid())
);

-- RINGS POLICIES
-- All admins can view and manage rings
CREATE POLICY "Admins can view all rings" ON rings
FOR SELECT TO authenticated
USING (
    EXISTS (SELECT 1 FROM admin_profiles WHERE user_id = auth.uid())
);

CREATE POLICY "Admins can update rings" ON rings
FOR UPDATE TO authenticated
USING (
    EXISTS (SELECT 1 FROM admin_profiles WHERE user_id = auth.uid())
);

-- WALLETS POLICIES
-- Admins can view and edit wallets
CREATE POLICY "Admins can view all wallets" ON wallets
FOR SELECT TO authenticated
USING (
    EXISTS (SELECT 1 FROM admin_profiles WHERE user_id = auth.uid())
);

CREATE POLICY "Admins can update wallets" ON wallets
FOR UPDATE TO authenticated
USING (
    EXISTS (SELECT 1 FROM admin_profiles WHERE user_id = auth.uid())
);

-- TRANSACTIONS POLICIES
-- Admins can view all transactions (read-only for admins)
CREATE POLICY "Admins can view transactions" ON transactions
FOR SELECT TO authenticated
USING (
    EXISTS (SELECT 1 FROM admin_profiles WHERE user_id = auth.uid())
);

-- AUDIT LOGS POLICIES (Read-only for admins)
CREATE POLICY "Admins can view audit logs" ON audit_logs
FOR SELECT TO authenticated
USING (
    EXISTS (SELECT 1 FROM admin_profiles WHERE user_id = auth.uid())
);

CREATE POLICY "Only system can insert audit logs" ON audit_logs
FOR INSERT TO authenticated
WITH CHECK (
    (SELECT role FROM admin_profiles WHERE user_id = auth.uid()) = 'SUPER_ADMIN'
);

-- SYSTEM ALERTS POLICIES
CREATE POLICY "Admins can view alerts" ON system_alerts
FOR SELECT TO authenticated
USING (
    EXISTS (SELECT 1 FROM admin_profiles WHERE user_id = auth.uid())
);

-- ADMIN SESSIONS POLICIES
CREATE POLICY "Users can view their own sessions" ON admin_sessions
FOR SELECT TO authenticated
USING (
    user_id IN (SELECT id FROM admin_profiles WHERE user_id = auth.uid())
);

-- BLOCK REASONS POLICIES
CREATE POLICY "Admins can view block reasons" ON block_reasons
FOR SELECT TO authenticated
USING (
    EXISTS (SELECT 1 FROM admin_profiles WHERE user_id = auth.uid())
);

-- ========================================
-- TRIGGERS FOR AUTOMATIC UPDATES
-- ========================================

-- Trigger to update admin_profiles.updated_at
CREATE OR REPLACE FUNCTION update_admin_profiles_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER admin_profiles_updated_at_trigger
BEFORE UPDATE ON admin_profiles
FOR EACH ROW
EXECUTE FUNCTION update_admin_profiles_timestamp();

-- Trigger to update users.updated_at
CREATE OR REPLACE FUNCTION update_users_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_updated_at_trigger
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION update_users_timestamp();

-- Trigger to update rings.updated_at
CREATE OR REPLACE FUNCTION update_rings_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER rings_updated_at_trigger
BEFORE UPDATE ON rings
FOR EACH ROW
EXECUTE FUNCTION update_rings_timestamp();

-- Trigger to update wallets.updated_at
CREATE OR REPLACE FUNCTION update_wallets_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER wallets_updated_at_trigger
BEFORE UPDATE ON wallets
FOR EACH ROW
EXECUTE FUNCTION update_wallets_timestamp();

-- Trigger to update system_alerts.updated_at
CREATE OR REPLACE FUNCTION update_system_alerts_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER system_alerts_updated_at_trigger
BEFORE UPDATE ON system_alerts
FOR EACH ROW
EXECUTE FUNCTION update_system_alerts_timestamp();

-- ========================================
-- STORED PROCEDURES / FUNCTIONS
-- ========================================

-- Function to log admin actions
CREATE OR REPLACE FUNCTION log_admin_action(
    p_admin_id UUID,
    p_admin_email TEXT,
    p_action_type TEXT,
    p_target_type TEXT,
    p_target_id UUID,
    p_target_name TEXT,
    p_description TEXT,
    p_status TEXT DEFAULT 'completed',
    p_error_message TEXT DEFAULT NULL,
    p_metadata JSONB DEFAULT '{}'::jsonb,
    p_ip_address INET DEFAULT NULL,
    p_user_agent TEXT DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
    v_log_id UUID;
BEGIN
    INSERT INTO audit_logs (
        admin_id, admin_email, action_type, target_type, target_id,
        target_name, description, status, error_message, metadata,
        ip_address, user_agent, created_at
    ) VALUES (
        p_admin_id, p_admin_email, p_action_type, p_target_type, p_target_id,
        p_target_name, p_description, p_status, p_error_message, p_metadata,
        p_ip_address, p_user_agent, NOW()
    )
    RETURNING id INTO v_log_id;
    
    RETURN v_log_id;
END;
$$ LANGUAGE plpgsql;

-- Function to suspend user
CREATE OR REPLACE FUNCTION suspend_user(
    p_user_id UUID,
    p_reason TEXT,
    p_admin_id UUID
)
RETURNS BOOLEAN AS $$
BEGIN
    -- Update user status
    UPDATE users
    SET status = 'suspended',
        block_reason = p_reason,
        blocked_by = p_admin_id,
        blocked_at = NOW()
    WHERE id = p_user_id;
    
    -- Log the action
    PERFORM log_admin_action(
        p_admin_id,
        (SELECT email FROM admin_profiles WHERE id = p_admin_id),
        'suspend_user',
        'user',
        p_user_id,
        (SELECT full_name FROM users WHERE id = p_user_id),
        'User suspended: ' || p_reason,
        'completed'
    );
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- Function to reactivate user
CREATE OR REPLACE FUNCTION reactivate_user(
    p_user_id UUID,
    p_admin_id UUID
)
RETURNS BOOLEAN AS $$
BEGIN
    -- Update user status
    UPDATE users
    SET status = 'active',
        block_reason = NULL,
        blocked_by = NULL,
        blocked_at = NULL
    WHERE id = p_user_id;
    
    -- Log the action
    PERFORM log_admin_action(
        p_admin_id,
        (SELECT email FROM admin_profiles WHERE id = p_admin_id),
        'reactivate_user',
        'user',
        p_user_id,
        (SELECT full_name FROM users WHERE id = p_user_id),
        'User reactivated',
        'completed'
    );
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- Function to set wallet limits
CREATE OR REPLACE FUNCTION set_wallet_limits(
    p_wallet_id UUID,
    p_daily_limit DECIMAL,
    p_monthly_limit DECIMAL,
    p_admin_id UUID
)
RETURNS BOOLEAN AS $$
DECLARE
    v_user_id UUID;
    v_user_name TEXT;
BEGIN
    -- Get user info
    SELECT user_id, u.full_name INTO v_user_id, v_user_name
    FROM wallets w
    JOIN users u ON w.user_id = u.id
    WHERE w.id = p_wallet_id;
    
    -- Update wallet
    UPDATE wallets
    SET daily_limit = p_daily_limit,
        monthly_limit = p_monthly_limit
    WHERE id = p_wallet_id;
    
    -- Log the action
    PERFORM log_admin_action(
        p_admin_id,
        (SELECT email FROM admin_profiles WHERE id = p_admin_id),
        'set_wallet_limits',
        'wallet',
        p_wallet_id,
        v_user_name,
        'Wallet limits updated: Daily=' || p_daily_limit || ', Monthly=' || p_monthly_limit,
        'completed'
    );
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- ========================================
-- SEED DATA (FOR DEVELOPMENT)
-- ========================================

-- Insert Block Reasons
INSERT INTO block_reasons (code, description, requires_justification) VALUES
('fraud_detected', 'Fraud detected on account', true),
('multiple_violations', 'Multiple policy violations', true),
('suspicious_activity', 'Suspicious activity detected', true),
('user_request', 'User requested account suspension', false),
('admin_decision', 'Admin decision', true),
('payment_failure', 'Failed to process payment', false),
('stolen_ring', 'Associated ring was marked as stolen', true)
ON CONFLICT (code) DO NOTHING;

-- Insert System Alerts (Examples)
INSERT INTO system_alerts (title, message, severity, alert_type) VALUES
('High Transaction Volume', 'Unusually high transaction volume detected', 'high', 'traffic'),
('Failed Sync', '5 rings failed to sync in the last hour', 'medium', 'system'),
('Low Battery Rings', '12 rings have battery below 20%', 'low', 'device')
ON CONFLICT DO NOTHING;

-- ========================================
-- VIEWS FOR ANALYTICS
-- ========================================

-- Dashboard Stats View
CREATE OR REPLACE VIEW v_dashboard_stats AS
SELECT
    (SELECT COUNT(*) FROM users WHERE status = 'active') as active_users,
    (SELECT COUNT(*) FROM users WHERE status = 'suspended') as suspended_users,
    (SELECT COUNT(*) FROM users WHERE status = 'inactive') as inactive_users,
    (SELECT COUNT(*) FROM rings WHERE status = 'active') as active_rings,
    (SELECT COUNT(*) FROM rings WHERE status = 'blocked') as blocked_rings,
    (SELECT COUNT(*) FROM rings WHERE is_stolen = true) as stolen_rings,
    (SELECT COUNT(*) FROM system_alerts WHERE is_resolved = false) as unresolved_alerts,
    (SELECT SUM(balance) FROM wallets WHERE is_enabled = true) as total_wallet_balance;

-- User Activity View
CREATE OR REPLACE VIEW v_user_activity AS
SELECT
    u.id,
    u.email,
    u.full_name,
    u.status,
    r.id as ring_id,
    r.ring_code,
    r.status as ring_status,
    w.balance,
    w.is_enabled as wallet_enabled,
    u.last_seen_at,
    u.created_at
FROM users u
LEFT JOIN rings r ON u.id = r.user_id
LEFT JOIN wallets w ON u.id = w.user_id
ORDER BY u.created_at DESC;

-- Audit Log Summary View
CREATE OR REPLACE VIEW v_audit_summary AS
SELECT
    DATE(created_at) as log_date,
    action_type,
    COUNT(*) as action_count,
    status
FROM audit_logs
GROUP BY DATE(created_at), action_type, status
ORDER BY log_date DESC;

-- ========================================
-- END OF SCHEMA
-- ========================================

-- VERIFICATION QUERIES (Run after setup to verify)
/*
-- Check all tables created
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' AND table_type = 'BASE TABLE';

-- Check indexes created
SELECT indexname FROM pg_indexes 
WHERE schemaname = 'public';

-- Check RLS policies
SELECT schemaname, tablename, policyname FROM pg_policies;

-- Check functions created
SELECT routine_name FROM information_schema.routines 
WHERE routine_schema = 'public' AND routine_type = 'FUNCTION';
*/
