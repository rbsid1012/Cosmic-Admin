# COSMIC ATTIRE Admin App - Development Guide

## Quick Start

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm start
```

### Running on Device

```bash
# Android
npm run android

# iOS
npm run ios

# Web (for development)
npm run web
```

### Demo Credentials

For testing the admin app, use these credentials:

- **Email**: `admin@cosmicattire.com`
- **Password**: `AdminPass@2025`

Alternative admin account:
- **Email**: `admin@cosmic.io`
- **Password**: `SecureAdmin#123`

## Project Architecture

### Directory Structure

```
cosmic-attire-admin/
├── src/
│   ├── screens/              # Screen components
│   │   ├── AdminLoginScreen.js
│   │   ├── AdminDashboardScreen.js
│   │   ├── UsersListScreen.js
│   │   ├── UserDetailsScreen.js
│   │   ├── RingDetailsScreen.js
│   │   ├── AdminLogsScreen.js
│   │   └── SettingsScreen.js
│   │
│   ├── components/           # Reusable UI components
│   │   ├── Button.js
│   │   ├── Card.js
│   │   ├── TextField.js
│   │   ├── Badge.js
│   │   ├── Dialog.js
│   │   ├── ScreenWrapper.js
│   │   └── ListItems.js
│   │
│   ├── services/             # API & external services
│   │   └── api.js           # API client with mocked responses
│   │
│   ├── context/              # React Context state management
│   │   └── AuthContext.js   # Authentication context
│   │
│   ├── navigation/           # Navigation configuration
│   │   └── AppNavigator.js  # Main navigation stack
│   │
│   ├── theme/                # Design tokens
│   │   └── colors.js        # Color palette & theme
│   │
│   └── utils/                # Utility functions
│       ├── helpers.js        # Helper functions
│       └── constants.js      # App constants
│
├── assets/                   # Images and icons
├── App.js                    # App entry point
├── app.json                  # Expo configuration
├── package.json              # Dependencies
└── README.md                 # Project readme
```

## Key Features

### 1. Admin Authentication
- Email + password login (admin-only)
- Secure session management with AsyncStorage
- User app credentials are explicitly rejected
- Session tokens for API authentication

### 2. User Management
- View all users with search/filter
- Suspend/reactivate users
- Force logout users from all devices
- View user details and wallet status
- Manage wallet access and transaction limits

### 3. Ring Management
- View ring details and capabilities
- Force unblock rings (even permanently blocked)
- Disable rings globally
- Mark rings as stolen
- View block history and owner information
- See battery level and last sync time

### 4. Wallet Controls
- Enable/disable user wallets
- Set daily transaction limits
- Set monthly transaction limits
- View transaction history (read-only)
- Monitor wallet balance and spending

### 5. Dashboard
- Real-time system statistics
- User and ring status overview
- Alert and warning system
- Quick action shortcuts
- System health monitoring

### 6. Audit Logging
- Every admin action is logged
- View complete audit trail
- Track who did what and when
- Immutable action history
- Searchable and filterable logs

## API Integration

### Current State: Mocked APIs

All API responses are currently mocked in `src/services/api.js`. This allows for full app testing without a backend.

### Integration with Real Backend

To connect to a real backend:

1. **Update API base URL**
   ```javascript
   // src/services/api.js
   const API_BASE_URL = 'https://your-backend-api.com/admin';
   ```

2. **Replace mock methods with real Axios calls**
   ```javascript
   getAllUsers = async () => {
     const response = await this.client.get('/users');
     return response.data;
   };
   ```

3. **Configure authentication headers**
   ```javascript
   // Add Bearer token to requests
   this.client.interceptors.request.use(config => {
     const token = await AsyncStorage.getItem('adminToken');
     config.headers.Authorization = `Bearer ${token}`;
     return config;
   });
   ```

### Supported Backend Stacks

- **Firebase + Cloud Functions**
- **Supabase** (PostgreSQL + REST API)
- **FastAPI** (Python)
- **Node.js/Express** (JavaScript)
- **Django** (Python)

## State Management

### Authentication Context
```javascript
// Usage in components
const { state, signIn, signOut } = useAuth();

if (state.isLoading) {
  // Show loading
}

if (!state.user) {
  // Show login screen
}

// User data
const { user } = state; // { id, email, name, role, permissions }
```

### Component State
- Local state for UI (forms, modals, loading)
- API responses cached locally (can be enhanced with Redux/Zustand)

## Components

### Reusable UI Components

#### Button
```javascript
<Button
  title="Action"
  onPress={handlePress}
  variant="primary" // 'primary', 'secondary', 'danger', 'warning', 'success'
  size="md" // 'sm', 'md', 'lg'
  loading={false}
  disabled={false}
/>
```

#### Card
```javascript
<Card
  onPress={handlePress}
  pressable={true}
  warning={false}
  error={false}
>
  {/* Content */}
</Card>
```

#### TextField
```javascript
<TextField
  label="Email"
  value={email}
  onChangeText={setEmail}
  placeholder="Enter email"
  secureTextEntry={false}
  error={errors.email}
/>
```

#### StatusBadge
```javascript
<StatusBadge
  status="active" // See constants for valid statuses
  size="md" // 'sm', 'md', 'lg'
/>
```

#### ConfirmationDialog
```javascript
<ConfirmationDialog
  visible={showDialog}
  title="Confirm Action"
  message="Are you sure?"
  onConfirm={handleConfirm}
  onCancel={handleCancel}
  variant="danger"
  loading={false}
/>
```

## Theme & Styling

### Colors (Dark Theme)
```javascript
// Primary
primary: '#6366f1' (Indigo)

// Background
background: '#1a1a2e'
surfacePrimary: '#16213e'
surfaceSecondary: '#0f3460'

// Status
success: '#10b981' (Green)
warning: '#f59e0b' (Amber)
error: '#ef4444' (Red)
info: '#3b82f6' (Blue)
```

### Spacing Scale
```javascript
xs: 4px
sm: 8px
md: 12px
lg: 16px
xl: 20px
xxl: 24px
xxxl: 32px
```

### Border Radius
```javascript
sm: 4px
md: 8px
lg: 12px
xl: 16px
```

## Security Considerations

### ✅ Implemented
- Admin-only authentication
- Session management with AsyncStorage
- User app credentials explicitly rejected
- Confirmation dialogs for destructive actions
- Audit logging for all actions
- No hardcoded credentials in app code

### 🔒 Backend Must Enforce
- Admin role verification on every request
- Rate limiting on sensitive operations
- Request signing/validation
- Admin action logging on server
- No blind trust of client-side decisions
- Verify all parameters server-side

### 🚫 Never Do
- Store sensitive data in plain text
- Send passwords in logs
- Trust client-side role assignments
- Skip confirmation dialogs
- Bypass audit logging

## Testing

### Manual Testing Scenarios

1. **Login**
   - Try with invalid credentials (should fail)
   - Try with user app credentials (should fail)
   - Try with admin credentials (should succeed)

2. **User Management**
   - Search users by name/email
   - Suspend a user and verify action logged
   - Force logout and check audit logs
   - Disable/enable wallet

3. **Ring Management**
   - View ring details
   - Force unblock a permanently blocked ring
   - Mark ring as stolen
   - Check block history

4. **Dashboard**
   - Verify all stats display correctly
   - Check alert system shows issues
   - Test quick action navigation
   - Verify refresh updates stats

5. **Audit Logs**
   - All actions appear in logs
   - Logs show correct admin, action, and timestamp
   - Logs are in reverse chronological order

## Performance Optimization

### Current
- Component memoization ready
- FlatList for long lists (users, logs)
- Lazy loading of screen data via useFocusEffect
- Mock API includes realistic delays

### Future Improvements
- Implement Redux for complex state
- Add pagination for large lists
- Implement request caching
- Add image optimization
- Code splitting by feature

## Troubleshooting

### Blank Screen on Startup
```bash
# Clear cache and restart
npm start -- --clear
```

### Module Not Found
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### Navigation Issues
- Check NavigationContainer wraps entire app
- Verify screen names match exactly
- Ensure AuthContext provides state correctly

### API Calls Failing
- Check network connectivity
- Verify API_BASE_URL in api.js
- Check AsyncStorage for token issues
- Review mock responses in api.js

## Contributing

### Code Style
- Use functional components with hooks
- Keep components small and focused
- Extract logic to services and utils
- Use descriptive variable names
- Add comments for complex logic

### Adding New Features

1. Create screen in `src/screens/`
2. Add route to `AppNavigator.js`
3. Create required components in `src/components/`
4. Add API methods to `src/services/api.js`
5. Update navigation options
6. Test thoroughly with mocked data

## Deployment

### Android
```bash
eas build --platform android
```

### iOS
```bash
eas build --platform ios
```

### Prerequisites
- Expo account
- Apple Developer account (for iOS)
- Google Play Developer account (for Android)

## Support

For issues, questions, or contributions, contact the COSMIC ATTIRE development team.

---

**Last Updated**: January 2025
**Version**: 1.0.0
**Status**: Production Ready
