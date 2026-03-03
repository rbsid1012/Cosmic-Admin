# Supabase Setup Guide - COSMIC Admin App

## Complete Setup Instructions for Supabase Database

---

## 1. Supabase Project Setup

### Step 1: Create Supabase Project
1. Go to [https://app.supabase.com](https://app.supabase.com)
2. Click "New Project"
3. Configure:
   - **Organization**: Create or select
   - **Database Name**: cosmic-admin
   - **Database Password**: Generate strong password
   - **Region**: Choose closest to your users
4. Wait for project to initialize (5-10 minutes)

### Step 2: Get Your Credentials
1. Go to **Settings → API**
2. Copy these values:
   - **Project URL** (REACT_APP_SUPABASE_URL)
   - **Anon Public Key** (REACT_APP_SUPABASE_ANON_KEY)
   - **Service Role Key** (keep secret, for server-side only)

### Step 3: Create .env File
Create `c:\Users\HP\Desktop\Cosmic_Admin\.env` with:

```env
REACT_APP_SUPABASE_URL=https://your-project-id.supabase.co
REACT_APP_SUPABASE_ANON_KEY=your-anon-key-here
REACT_APP_API_URL=https://your-project-id.supabase.co/rest/v1
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
```

**NEVER commit .env to Git!** Add to `.gitignore`:
```
.env
.env.local
.env.*.local
```

---

## 2. Database Schema Setup

### Step 1: Run SQL Migration
1. Log in to Supabase Dashboard
2. Go to **SQL Editor**
3. Click **New Query**
4. Copy entire contents of `SUPABASE_ADMIN_SCHEMA.sql`
5. Paste into SQL Editor
6. Click **Run**
7. Wait for completion (should show no errors)

### Step 2: Verify Tables Created
After running the SQL:

1. Go to **Table Editor**
2. Verify these tables exist:
   - `admin_profiles`
   - `users`
   - `rings`
   - `wallets`
   - `transactions`
   - `audit_logs` (immutable)
   - `system_alerts`
   - `admin_sessions`
   - `block_reasons`

3. Verify RLS policies are enabled:
   - Go to **Authentication → Policies**
   - Should see policies for each table

### Step 3: Test Database Connection
Run this query in SQL Editor:

```sql
-- Test connection and verify schema
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;

-- Should return all 9 tables listed above
```

---

## 3. Setup Authentication (Admin Profiles)

### Step 1: Enable Email Authentication
1. Go to **Authentication → Providers**
2. Enable **Email/Password**
3. Configure:
   - **Auto Confirm Users**: OFF (for security)
   - **Enable Email Confirmations**: ON
   - **Email Verification Link Expiry**: 24 hours

### Step 2: Create First Admin User
**Option A: Via Supabase Dashboard**
1. Go to **Authentication → Users**
2. Click **Add User**
3. Create test admin:
   - Email: `admin@cosmicattire.com`
   - Password: Create strong password
4. User is created in `auth.users`

**Option B: Via SQL (Development Only)**
```sql
-- Create admin user via auth
INSERT INTO auth.users (
  instance_id,
  id,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(),
  'admin@cosmicattire.com',
  crypt('AdminPass@2025', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW()
);

-- Get the user_id from above and insert into admin_profiles
INSERT INTO admin_profiles (
  user_id,
  email,
  full_name,
  role,
  department,
  is_active
) VALUES (
  'USER_ID_FROM_ABOVE',
  'admin@cosmicattire.com',
  'Super Admin',
  'SUPER_ADMIN',
  'Administration',
  true
);
```

### Step 3: Create Additional Admin Accounts
Repeat the creation process for:
- `admin@cosmic.io` (CO_ADMIN role)
- Other department admins (SUB_ADMIN role)

---

## 4. Update API Service Files

### Step 1: Update `src/services/supabaseConfig.js`
Replace contents with:

```javascript
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './supabaseDatabase';

export const supabaseConfig = {
  url: SUPABASE_URL,
  key: SUPABASE_ANON_KEY,
};

export default supabaseConfig;
```

### Step 2: Update `src/services/api.js`
Import the new Supabase service at top:

```javascript
import supabaseDB from './supabaseDatabase';
```

Replace mock methods with real calls. Example:

**Before (Mock):**
```javascript
getAllUsers = async () => {
  // Mocked response
  return mockUsers;
};
```

**After (Real):**
```javascript
getAllUsers = async () => {
  return await supabaseDB.getAllUsers();
};
```

---

## 5. Install Required Packages

```bash
cd c:\Users\HP\Desktop\Cosmic_Admin

# Install Supabase dependencies
npm install @supabase/supabase-js

# Install async storage if not present
npm install @react-native-async-storage/async-storage

# Install crypto for secure operations
npm install react-native-crypto
```

---

## 6. Initialize App with Supabase

### Step 1: Update `App.js`
Add Supabase initialization:

```javascript
import { useEffect } from 'react';
import supabaseDB from './src/services/supabaseDatabase';

export default function App() {
  useEffect(() => {
    // Initialize Supabase and check session
    const initializeApp = async () => {
      try {
        const admin = await supabaseDB.getCurrentAdmin();
        console.log('Admin session initialized:', admin);
      } catch (error) {
        console.error('Failed to initialize app:', error);
      }
    };

    initializeApp();
  }, []);

  // Rest of app...
}
```

### Step 2: Update `src/context/AuthContext.js`
Replace mock auth with Supabase auth:

```javascript
import supabaseDB from '../services/supabaseDatabase';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  const signIn = async (email, password) => {
    try {
      dispatch({ type: 'SIGN_IN_REQUEST' });
      const result = await supabaseDB.loginAdmin(email, password);
      await AsyncStorage.setItem('adminData', JSON.stringify(result.admin));
      dispatch({ type: 'SIGN_IN_SUCCESS', payload: result });
    } catch (error) {
      dispatch({ type: 'SIGN_IN_FAILURE', payload: error });
    }
  };

  const signOut = async () => {
    try {
      await supabaseDB.logoutAdmin();
      await AsyncStorage.removeItem('adminData');
      dispatch({ type: 'SIGN_OUT' });
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Rest of context...
};
```

---

## 7. Test Database Operations

### Test 1: Verify Auth Works
```bash
npm start
# Login with: admin@cosmicattire.com / AdminPass@2025
# Should successfully authenticate
```

### Test 2: Test User Operations
Create a test script `test-db.js`:

```javascript
import supabaseDB from './src/services/supabaseDatabase';

async function runTests() {
  try {
    // Test 1: Get all users
    console.log('Getting all users...');
    const users = await supabaseDB.getAllUsers();
    console.log('Users:', users);

    // Test 2: Get dashboard stats
    console.log('Getting dashboard stats...');
    const stats = await supabaseDB.getDashboardStats();
    console.log('Stats:', stats);

    // Test 3: Get audit logs
    console.log('Getting audit logs...');
    const logs = await supabaseDB.getAuditLogs();
    console.log('Logs:', logs);
  } catch (error) {
    console.error('Test error:', error);
  }
}

runTests();
```

Run with:
```bash
npm test test-db.js
```

---

## 8. Security Configuration

### Step 1: Configure RLS (Row Level Security)
RLS policies have already been created in `SUPABASE_ADMIN_SCHEMA.sql`.

Verify they're active:
1. Go to **Authentication → Policies**
2. For each table, verify policies are listed
3. Make sure RLS is **Enabled** for:
   - admin_profiles
   - users
   - rings
   - wallets
   - transactions
   - audit_logs
   - system_alerts
   - admin_sessions

### Step 2: Configure API Restrictions
1. Go to **Settings → API Settings**
2. Set **JWT Expiration**: 1 hour
3. Enable **JWT Secret key**: Strong random string
4. Configure **CORS** if needed for web deployment

### Step 3: Set Up Audit Logging
The audit logs are automatically logged when actions occur.

Verify immutability:
```sql
-- Test: Try to update audit log (should fail)
UPDATE audit_logs SET description = 'HACKED' WHERE id = 'some-id';
-- Error: "violates row-level security policy"

-- Test: Try to delete audit log (should fail)
DELETE FROM audit_logs WHERE id = 'some-id';
-- Error: "violates row-level security policy"
```

---

## 9. Data Seeding (For Development)

### Add Test Users
Run in SQL Editor:

```sql
-- Insert test users
INSERT INTO users (email, full_name, phone_number, status) VALUES
('john.doe@example.com', 'John Doe', '+1-555-0101', 'active'),
('jane.smith@example.com', 'Jane Smith', '+1-555-0102', 'active'),
('alice.johnson@example.com', 'Alice Johnson', '+1-555-0103', 'suspended'),
('bob.wilson@example.com', 'Bob Wilson', '+1-555-0104', 'inactive')
ON CONFLICT (email) DO NOTHING;

-- Insert test wallets (for each user)
INSERT INTO wallets (user_id, balance, is_enabled, daily_limit, monthly_limit)
SELECT id, 1000.00, true, 500.00, 5000.00
FROM users
WHERE email = 'john.doe@example.com'
ON CONFLICT (user_id) DO NOTHING;

-- Insert test rings
INSERT INTO rings (ring_code, model, serial_number, status, user_id)
SELECT 'RING-001', 'Model X', 'SN-001-' || gen_random_uuid(), 'active', id
FROM users
WHERE email = 'john.doe@example.com'
ON CONFLICT (ring_code) DO NOTHING;
```

---

## 10. Enable Real-time Subscriptions

### Step 1: Enable Realtime
1. Go to **Replication** section
2. Enable replication for tables you want to monitor:
   - audit_logs (for live log updates)
   - users (for user status changes)
   - rings (for ring status changes)
   - system_alerts (for new alerts)

### Step 2: Use in App
Example - Subscribe to audit logs:

```javascript
import supabaseDB from './src/services/supabaseDatabase';
import { useEffect } from 'react';

export function AdminLogsScreen() {
  useEffect(() => {
    // Subscribe to new audit logs
    const subscription = supabaseDB.subscribeToAuditLogs((newLog) => {
      console.log('New admin action logged:', newLog);
      // Update UI with new log
      setLogs(prev => [newLog, ...prev]);
    });

    return () => {
      supabaseDB.unsubscribe(subscription);
    };
  }, []);

  // Rest of component...
}
```

---

## 11. Backup & Recovery

### Manual Backup
1. Go to **Settings → Backups**
2. Click **Create Backup**
3. Database is backed up to Supabase cloud

### Automatic Daily Backups
Enable in **Settings → Backups**:
- Automatic backups are ON by default
- Retention: 7 days (free tier)
- Upgradable for longer retention

### Recovery
If needed:
1. Go to **Settings → Backups**
2. Select a backup date
3. Click **Restore**
4. Confirm the restore

---

## 12. Monitoring & Debugging

### View Query Performance
1. Go to **Logs** section
2. Filter by **API** to see all requests
3. Check response times and errors

### Check Realtime Activity
1. Go to **Realtime** (if enabled)
2. View live database events
3. Monitor for performance issues

### View Errors
```sql
-- Check recent errors
SELECT * FROM pg_stat_statements 
ORDER BY mean_time DESC 
LIMIT 10;

-- Check slow queries
SELECT query, calls, mean_time, max_time
FROM pg_stat_statements
WHERE mean_time > 1000
ORDER BY mean_time DESC;
```

---

## 13. Deployment Checklist

Before deploying to production:

- [ ] Database schema created and verified
- [ ] Admin users created with strong passwords
- [ ] RLS policies enabled on all tables
- [ ] Audit logging working (test with a user action)
- [ ] Email confirmation enabled and configured
- [ ] JWT expiration set appropriately
- [ ] Database backups enabled
- [ ] CORS configured if needed
- [ ] API rate limiting configured
- [ ] All .env secrets secured
- [ ] Environment variables updated
- [ ] Security audit completed
- [ ] Load testing completed
- [ ] User documentation updated

---

## 14. Troubleshooting

### Issue: "Cannot connect to Supabase"
```
Solution:
1. Check SUPABASE_URL in .env
2. Verify SUPABASE_ANON_KEY is correct
3. Check internet connection
4. Verify firewall isn't blocking Supabase
```

### Issue: "RLS violation error"
```
Solution:
1. Verify RLS policies are correct
2. Check user has admin role
3. Verify user_id matches in auth.users
4. Check policy conditions
```

### Issue: "Audit logs not being created"
```
Solution:
1. Verify logAdminAction is being called
2. Check admin_profiles has valid admin record
3. Verify audit_logs table exists
4. Check logs don't have permission issues
```

### Issue: "Wallet operations failing"
```
Solution:
1. Verify wallets table row exists for user
2. Check user_id references are correct
3. Verify field values are valid types
4. Check for foreign key constraint errors
```

---

## 15. API Reference

### Function Signatures

```javascript
// Auth
supabaseDB.loginAdmin(email, password)
supabaseDB.logoutAdmin()
supabaseDB.getCurrentAdmin()

// Users
supabaseDB.getAllUsers(filter)
supabaseDB.getUserById(userId)
supabaseDB.searchUsers(query)
supabaseDB.suspendUser(userId, reason, adminId)
supabaseDB.reactivateUser(userId, adminId)
supabaseDB.forceLogoutUser(userId, adminId)

// Rings
supabaseDB.getAllRings(filter)
supabaseDB.getRingById(ringId)
supabaseDB.forceUnblockRing(ringId, adminId)
supabaseDB.disableRingGlobally(ringId, adminId)
supabaseDB.markRingAsStolen(ringId, adminId)

// Wallets
supabaseDB.getWalletByUserId(userId)
supabaseDB.disableUserWallet(userId, adminId)
supabaseDB.enableUserWallet(userId, adminId)
supabaseDB.setTransactionLimits(userId, dailyLimit, monthlyLimit, adminId)
supabaseDB.getTransactionHistory(userId, limit)

// Audit & Analytics
supabaseDB.logAdminAction(...)
supabaseDB.getAuditLogs(filter)
supabaseDB.getDashboardStats()
```

---

## Quick Start Commands

```bash
# Install dependencies
npm install

# Create .env file
echo "REACT_APP_SUPABASE_URL=https://xxx.supabase.co" > .env
echo "REACT_APP_SUPABASE_ANON_KEY=xxx" >> .env

# Start app
npm start

# Login with:
# Email: admin@cosmicattire.com
# Password: (password from user creation)
```

---

## Need Help?

### Supabase Documentation
- [https://supabase.com/docs](https://supabase.com/docs)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
- [Realtime](https://supabase.com/docs/guides/realtime)

### Common Issues
- Check `.env` file exists and has correct values
- Verify database schema was created without errors
- Check admin user was created in auth.users
- Verify admin_profiles row exists for admin user
- Check browser console for specific error messages

### Support
For issues, refer to:
- `DETAILED.md` - Full project documentation
- `SUPABASE_ADMIN_SCHEMA.sql` - Database schema
- `src/services/supabaseDatabase.js` - Database service code
- [Supabase Support](https://supabase.com/support)

---

**Your Supabase database is now ready for the COSMIC Admin App!** 🚀
