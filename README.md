# COSMIC ATTIRE Admin App

A professional, enterprise-grade admin application for the COSMIC ATTIRE IoT smart ring platform. This app allows administrators to manage users, control rings, monitor systems, and override user actions when necessary.

## Features

- **Admin Authentication**: Secure email + password login for admins only
- **User Management**: View, suspend, reactivate, and manage users
- **Ring Management**: Control ring status, block/unblock rings, mark as stolen
- **Wallet Controls**: Manage user wallets, set transaction limits
- **Admin Dashboard**: Real-time overview of system status
- **Audit Logging**: Complete audit trail of all admin actions
- **Professional UI**: Dark theme, enterprise-style design

## Project Structure

```
src/
├── screens/          # All screen components
├── components/       # Reusable UI components
├── services/         # API communication & mocked services
├── context/          # React Context for state management
├── theme/            # Design tokens and styling
├── utils/            # Helper functions and constants
└── navigation/       # Navigation configuration

assets/              # Images and icons
```

## Getting Started

### Prerequisites

- Node.js (14+)
- Expo CLI: `npm install -g expo-cli`

### Installation

```bash
# Install dependencies
npm install

# Start the development server
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios

# Run on Web
npm run web
```

## Technology Stack

- **Framework**: React Native + Expo
- **Navigation**: React Navigation (Native Stack)
- **State Management**: React Context API
- **API Client**: Axios (mocked initially)
- **Storage**: AsyncStorage for secure session management

## Architecture Principles

1. **Separation of Concerns**: UI, business logic, and API communication are separated
2. **Scalability**: Modular structure for easy feature additions
3. **Security**: Admin-only access, no user app credentials accepted
4. **Transparency**: All actions logged and auditable
5. **Backend-Driven**: True source of truth is backend, not local state

## Admin Actions

### Users
- Suspend user account
- Reactivate user account
- Force logout
- View user details and history

### Rings
- Force unblock ring (even if permanently blocked)
- Disable ring globally
- Mark ring as stolen
- Monitor ring status in real-time

### Wallet
- Disable/enable user wallet
- Set daily transaction limits
- Set monthly transaction limits
- View transaction history (read-only)

### System
- View all audit logs
- Monitor system health
- View admin activity

## Security Rules

- Admin app has higher authority than user app
- User app cannot override admin decisions
- All sensitive actions require confirmation
- All admin actions are immutably logged
- Session expires after inactivity
- Admin credentials are never stored in plain text

## API Integration

Currently uses mocked API responses. To connect to a real backend:

1. Update `src/services/api.js` with actual API endpoints
2. Replace mock responses with real API calls
3. Ensure backend validates all admin requests

Supported backends:
- Firebase + Cloud Functions
- Supabase
- FastAPI
- Custom Node.js/Express backend

## Development Notes

- All critical state should come from the backend API
- No business logic should be hardcoded in UI components
- Every admin action must be logged in the audit system
- Confirmation dialogs are mandatory for destructive actions
- Dark theme is used throughout for professional appearance

## License

Internal COSMIC ATTIRE Project. Not for public distribution.
