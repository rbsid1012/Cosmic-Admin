# COSMIC Admin App - Quick Launch Guide

## 🚀 Start Development

### 1. Install Dependencies (Already Done ✓)
```bash
cd cosmic-attire-admin
npm install
```

### 2. Launch Development Server
```bash
npm start
```

This will open the Expo menu. Choose:
- **a** → Android emulator
- **i** → iOS simulator
- **w** → Web browser

### 3. Login
Use these admin credentials:
- **Email**: `admin@cosmicattire.com`
- **Password**: `AdminPass@2025`

## 📱 Available Screens

After login, you'll have access to:

### Dashboard
- System overview with stats
- User and ring statistics
- Alerts and warnings
- Quick action buttons

### Users Management
- Search/filter users by name or email
- View user details and assigned ring
- Suspend/reactivate accounts
- Force logout from all devices
- Manage wallet and transaction limits

### Ring Details
- View ring information and capabilities
- See owner and pairing history
- Check battery and sync status
- Force unblock rings
- Disable rings globally
- Mark rings as stolen

### Admin Logs
- View all admin actions in audit trail
- See who did what and when
- Filter and search logs
- All actions are immutable and logged

### Settings
- View admin account details
- Session information
- Clear cache
- Logout

## 🔐 Security Notes

**This is an ADMIN-ONLY app**
- User app credentials will NOT work
- Only pre-configured admin accounts can login
- All actions are logged and auditable
- Confirmation required for sensitive operations

## 📋 What's Mocked (MVP)

All API calls currently return mock data:
- User lists
- Ring information
- Transaction history
- Dashboard statistics
- Audit logs

This allows full feature testing without a backend.

## 🔌 Connect to Real Backend

To use a real backend:

1. Open `src/services/api.js`
2. Update `API_BASE_URL` to your backend URL
3. Replace mock methods with real API calls
4. Configure authentication headers
5. Test thoroughly

## 📚 Documentation

- **README.md**: Project overview
- **DEVELOPMENT.md**: Detailed development guide  
- **ARCHITECTURE.md**: Complete architecture documentation

## 🎯 Key Features to Test

### ✅ Test These Actions

1. **User Management**
   - Search users
   - View user details
   - Suspend a user
   - Reactivate a user
   - Force logout

2. **Ring Control** (Admin Override)
   - View ring details
   - Force unblock a blocked ring
   - Mark ring as stolen
   - Disable ring globally

3. **Wallet Controls**
   - Disable wallet
   - Enable wallet
   - View transaction limits

4. **Audit Trail**
   - Check that all actions appear in logs
   - Verify admin, action, and timestamp

## 🐛 Troubleshooting

### Blank Screen?
```bash
npm start -- --clear
```

### Module Error?
```bash
rm -rf node_modules package-lock.json
npm install
```

### Port Already in Use?
Expo will prompt to use a different port - accept it.

## 💡 Project Structure

```
src/
├── screens/       ← All app screens
├── components/    ← Reusable UI components
├── services/      ← API and external services
├── context/       ← State management (Auth)
├── navigation/    ← App navigation setup
├── theme/         ← Design tokens and colors
└── utils/         ← Helper functions and constants
```

## 🔧 Development Tips

### To Add a New Feature
1. Create screen in `src/screens/`
2. Add route in `src/navigation/AppNavigator.js`
3. Create components in `src/components/`
4. Add API methods in `src/services/api.js`
5. Test with mock data

### To Integrate Backend
1. Update API base URL
2. Add error handling
3. Configure auth headers
4. Test real API calls
5. Remove mock data

## 📞 Need Help?

- Check `DEVELOPMENT.md` for detailed guide
- Review `ARCHITECTURE.md` for design decisions
- Check component stories in code comments
- Review API methods in `src/services/api.js`

## ✨ What's Next?

### Phase 1 (Current)
- ✓ Auth system
- ✓ Dashboard
- ✓ User management
- ✓ Ring control
- ✓ Wallet management
- ✓ Audit logs

### Phase 2
- [ ] Real backend connection
- [ ] Advanced search filters
- [ ] Bulk operations
- [ ] Reports and analytics

### Phase 3
- [ ] Two-factor auth
- [ ] API webhooks
- [ ] Advanced reporting
- [ ] System health monitoring

---

**Ready to launch?** → `npm start`

**Questions?** → Check documentation files

**Found a bug?** → File an issue with reproduction steps

Good luck! 🚀
