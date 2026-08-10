-- IAM SYSTEM MIGRATION V4 (SIMPLIFIED POLICIES)
-- Run this in Supabase SQL Editor

-- 1. Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. CREATE REGIONS TABLE
CREATE TABLE IF NOT EXISTS regions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. UPDATE PROFILES TABLE
-- Ensure profiles uses user_id as PK
CREATE TABLE IF NOT EXISTS profiles (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id), 
    email TEXT,
    full_name TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add IAM columns
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS role TEXT CHECK (role IN ('SUPER_ADMIN', 'CO_ADMIN', 'SUB_ADMIN', 'USER')) DEFAULT 'USER',
ADD COLUMN IF NOT EXISTS regions TEXT[] DEFAULT '{}'; 

-- 4. CREATE ADMIN PERMISSIONS TABLE
CREATE TABLE IF NOT EXISTS admin_permissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    region_id UUID REFERENCES regions(id) ON DELETE CASCADE,
    permissions JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, region_id)
);

-- 5. ENABLE ROW LEVEL SECURITY
ALTER TABLE regions ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_permissions ENABLE ROW LEVEL SECURITY;

-- 6. RLS POLICIES (DROP FIRST)
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON regions;
DROP POLICY IF EXISTS "Enable insert for Super Admins only" ON regions;
DROP POLICY IF EXISTS "Super Admin View All" ON profiles;
DROP POLICY IF EXISTS "Super Admin Manage All Permissions" ON admin_permissions;
DROP POLICY IF EXISTS "Co-Admin View Region Permissions" ON admin_permissions;

-- REGIONS POLICIES
CREATE POLICY "Enable read access for authenticated users" ON regions
FOR SELECT TO authenticated USING (true);

CREATE POLICY "Enable insert for Super Admins only" ON regions
FOR INSERT TO authenticated 
WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'SUPER_ADMIN')
);

-- PROFILES POLICIES
CREATE POLICY "Super Admin View All" ON profiles
FOR SELECT TO authenticated
USING (
    -- Check if current user is Super Admin
    (SELECT role FROM profiles WHERE user_id = auth.uid()) = 'SUPER_ADMIN' 
    OR 
    user_id = auth.uid()
);

-- ADMIN PERMISSIONS POLICIES
-- 1. Super Admin: Access Everything
CREATE POLICY "Super Admin Manage All Permissions" ON admin_permissions
FOR ALL TO authenticated
USING (
    EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'SUPER_ADMIN')
);

-- 2. Co-Admin: View permissions for their regions
-- Simplified logic: Allow if the row's region_id is in the current user's assigned regions list.
CREATE POLICY "Co-Admin View Region Permissions" ON admin_permissions
FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM profiles 
        WHERE profiles.user_id = auth.uid() 
        AND profiles.role = 'CO_ADMIN'
        AND admin_permissions.region_id::text = ANY(profiles.regions)
    )
);

-- 7. SEED DATA (Safe Insert)
INSERT INTO regions (name) VALUES 
('North India'), 
('South India'), 
('East India'), 
('West India')
ON CONFLICT (name) DO NOTHING;
