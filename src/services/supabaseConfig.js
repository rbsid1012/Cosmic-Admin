/**
 * Supabase Configuration
 * 
 * Production Note:
 * Replace these values with your actual Supabase project credentials
 * From: https://app.supabase.com/projects
 * 
 * NEVER commit actual credentials to version control
 * Use environment variables or secure config management instead
 */

export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://your-project.supabase.co';
export const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'your-anon-key';

// Database Tables Schema (Reference)
// ====================================

/*
CREATE TABLE locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  zone TEXT NOT NULL,
  venue_type TEXT NOT NULL, -- 'gate', 'cafe', 'office', 'hostel', 'event'
  coordinates JSONB, -- { latitude, longitude }
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id UUID REFERENCES locations(id),
  user_id UUID NOT NULL,
  ring_id UUID,
  action_type TEXT NOT NULL, -- 'entry', 'exit', 'payment', 'ring_used'
  status TEXT DEFAULT 'success', -- 'success', 'blocked', 'failed'
  timestamp TIMESTAMP DEFAULT now(),
  metadata JSONB
);

CREATE TABLE rings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  ring_code TEXT UNIQUE NOT NULL,
  is_active BOOLEAN DEFAULT true,
  last_used_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE profiles (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES rings(user_id),
  name TEXT,
  email TEXT,
  created_at TIMESTAMP DEFAULT now()
);

-- Indexes for performance
CREATE INDEX idx_activity_logs_location ON activity_logs(location_id);
CREATE INDEX idx_activity_logs_timestamp ON activity_logs(timestamp DESC);
CREATE INDEX idx_activity_logs_user ON activity_logs(user_id);
CREATE INDEX idx_locations_zone ON locations(zone);

-- Real-time subscriptions enabled on:
ALTER PUBLICATION supabase_realtime ADD TABLE locations;
ALTER PUBLICATION supabase_realtime ADD TABLE activity_logs;
*/

export default {
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
};
