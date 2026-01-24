# IAM System - Visual Implementation Guide

**Quick Visual Reference for IAM System**
**January 24, 2026**

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     ADMIN APPLICATION                       │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│                    ┌──────────────────┐                      │
│                    │  SETTINGS SCREEN │                      │
│                    └────────┬─────────┘                      │
│                             │                                │
│                    Is user ADMIN/SUPER_ADMIN?               │
│                    ├─ Yes: Show "Admin Access Control"      │
│                    └─ No: Hide item                          │
│                             │                                │
│                    ┌────────▼─────────────────┐              │
│                    │ AdminAccessControl Screen│              │
│                    │ ├─ Sub-Admin List       │              │
│                    │ ├─ Add Sub-Admin Button │              │
│                    │ └─ Manage Permissions   │              │
│                    └────────┬─────────────────┘              │
│                             │                                │
│                 ┌───────────┴───────────┐                    │
│                 │                       │                    │
│         ┌───────▼──────────┐  ┌────────▼──────────┐         │
│         │AddSubAdminScreen │  │PermissionDetail   │         │
│         │                  │  │ Screen            │         │
│         │ • Full Name      │  │                   │         │
│         │ • Email          │  │ • 6 Permission    │         │
│         │ • Create         │  │   Toggles         │         │
│         │                  │  │ • Save Changes    │         │
│         └──────────────────┘  └───────────────────┘         │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

---

## 📱 Screen Flow Diagram

```
START
  ↓
Settings Tab
  ↓
Admin? ──NO──→ Hide "Admin Access Control"
  │
  YES
  ↓
Tap "Admin Access Control"
  ↓
AdminAccessControl Screen
  │
  ├─ Authorization Check
  │  ├─ ADMIN? ✅
  │  ├─ SUPER_ADMIN? ✅
  │  ├─ SUB_ADMIN? ❌ → Access Denied → Back
  │  └─ CUSTOMER? ❌ → Access Denied → Back
  │
  ├─ Show Sub-Admin List
  │  ├─ Name
  │  ├─ Email
  │  ├─ Status
  │  └─ "Manage Permissions" Button
  │
  └─ Show "+ Add Sub-Admin" Button
      │
      ├─ Click "Add Sub-Admin"
      │  ↓
      │  AddSubAdmin Screen
      │  ├─ Enter Full Name
      │  ├─ Enter Email
      │  ├─ Validate inputs
      │  ├─ Click "Create"
      │  ├─ API call: createSubAdmin()
      │  ├─ Success: Return to list
      │  └─ Error: Show alert
      │
      └─ Click "Manage Permissions"
         ↓
         PermissionDetail Screen
         ├─ Show Sub-Admin Info
         ├─ 6 Permission Toggles
         │  ├─ can_view_users
         │  ├─ can_view_logs
         │  ├─ can_manage_rings
         │  ├─ can_block_ring
         │  ├─ can_unblock_ring
         │  └─ can_view_payments
         ├─ Click toggle to enable/disable
         ├─ Show "Save Changes" button (if changed)
         ├─ Click "Save Changes"
         ├─ API call: updateAdminPermissions()
         └─ Success: Return to list
```

---

## 🔐 Authorization Flow

```
┌─────────────────────────────────────────┐
│  User attempts to access IAM            │
└─────────────────────────────────────────┘
         │
         ▼
    ┌─────────────┐
    │ Get user    │
    │ role from   │
    │ AuthContext │
    └────┬────────┘
         │
    ┌────▼────────────────────┐
    │ Is ADMIN or SUPER_ADMIN?│
    └────┬────────────┬───────┘
         │            │
        YES           NO
         │            │
         │       ┌────▼─────────────┐
         │       │ Set authorized   │
         │       │ = false          │
         │       └────┬─────────────┘
         │            │
         │       ┌────▼──────────────┐
         │       │ Show Alert:       │
         │       │ "Access Denied"   │
         │       └────┬──────────────┘
         │            │
    ┌────▼─────────┐ ┌▼──────────────────┐
    │ Show IAM     │ │ Navigate back     │
    │ Content      │ │ No crash, no error│
    └──────────────┘ └───────────────────┘
```

---

## 📊 Data Flow

```
UI Input (Form)
    │
    ├─ Full Name: "John Manager"
    ├─ Email: "john@cosmic.com"
    └─ Role: "SUB_ADMIN"
         │
         ▼
Validation Layer
    ├─ Full Name required? ✅
    ├─ Email format valid? ✅
    └─ All fields valid? ✅
         │
         ▼
API Layer (apiClient)
    │
    └─ createSubAdmin({
        full_name: "John Manager",
        email: "john@cosmic.com",
        role: "SUB_ADMIN"
       })
         │
         ▼
Backend (Production: Supabase)
    ├─ Create user in Auth
    ├─ Set role in profiles table
    ├─ Create permissions in admin_permissions
    └─ Send welcome email
         │
         ▼
Response
    └─ {
        status: "success",
        data: { ... },
        message: "Sub-admin created"
       }
         │
         ▼
UI Update
    ├─ Show success message
    ├─ Refresh sub-admin list
    └─ Navigate back
```

---

## 🎨 UI Component Hierarchy

```
SettingsScreen
│
├─ Admin Account Section
├─ Session Information Section
├─ App Settings Section
│
├─ [ADMIN ONLY] Security & Access Section
│  │
│  └─ Card (pressable)
│     ├─ Title: "Admin Access Control"
│     └─ Subtitle: "Manage sub-admins & permissions"
│
└─ About Section

When card is pressed → Navigate to AdminAccessControlScreen

AdminAccessControlScreen
│
├─ CustomHeader (title bar)
│
├─ Card (warning)
│  └─ "Admin Only - IAM" security notice
│
├─ Section: "Add New Sub-Admin"
│  └─ Button: "+ Add Sub-Admin"
│
├─ Section: "Sub-Admins (n)"
│  │
│  └─ FlatList of sub-admins
│     │
│     └─ Card (per sub-admin)
│        ├─ Admin Header
│        │  ├─ Admin Info
│        │  │  ├─ Name
│        │  │  └─ Email
│        │  └─ Status Badge
│        └─ Actions
│           └─ "Manage Permissions" Button

AddSubAdminScreen
│
├─ CustomHeader (title bar)
│
├─ SectionHeader: "Create New Sub-Admin"
│
├─ Card (info)
│  └─ Info text about email confirmation
│
├─ Card (form)
│  ├─ TextField: Full Name
│  ├─ TextField: Email
│  └─ Display: Role
│
└─ Button Group
   ├─ "Create Sub-Admin" (success button)
   └─ "Cancel" (secondary button)

PermissionDetailScreen
│
├─ CustomHeader (title bar)
│
├─ Card (sub-admin info)
│  ├─ Name
│  └─ Email
│
├─ SectionHeader: "Manage Permissions"
│
├─ Card (permission toggles)
│  ├─ "View Users" + Switch
│  ├─ "View Activity Logs" + Switch
│  ├─ "Manage Rings" + Switch
│  ├─ "Block Rings" + Switch
│  ├─ "Unblock Rings" + Switch
│  └─ "View Payments" + Switch
│
└─ Button Group
   ├─ "Save Changes" (success button - conditional)
   └─ "Back" (secondary button)
```

---

## 🔄 Permission Toggle State Machine

```
Initial State: Permissions loaded from database

User Interaction:
  │
  ├─ User clicks toggle for "can_view_users"
  │  └─ State: permissions.can_view_users = !previous
  │
  ├─ User clicks another toggle
  │  └─ Track changes: changed = true
  │
  └─ User clicks "Save Changes"
     │
     ├─ Send to API: updateAdminPermissions(userId, permissions)
     │
     ├─ Backend updates database
     │
     └─ Response:
        ├─ Success: Show message, set changed = false
        └─ Error: Show alert, keep changed = true
```

---

## 📋 Form Validation Flow

```
┌─────────────────────────┐
│ User enters Full Name   │
└────┬────────────────────┘
     │
     ▼
┌─────────────────────────┐
│ onChange handler        │
│ setFullName(input)      │
└────┬────────────────────┘
     │
     ▼
┌──────────────────────────────────────┐
│ User enters Email                    │
└────┬───────────────────────────────────┘
     │
     ▼
┌──────────────────────────────────────┐
│ onChange handler                     │
│ setEmail(input)                      │
└────┬───────────────────────────────────┘
     │
     ▼
┌──────────────────────────────────────┐
│ User clicks "Create Sub-Admin"       │
└────┬───────────────────────────────────┘
     │
     ▼
┌──────────────────────────────────────┐
│ Validation: validateForm()           │
│ ├─ Full Name empty?                  │
│ ├─ Email empty?                      │
│ └─ Email format valid?               │
└────┬────────────────────────┬────────┘
     │                        │
    INVALID                 VALID
     │                        │
     ▼                        ▼
┌─────────────┐    ┌────────────────────┐
│ Show errors │    │ API call           │
│ Highlight  │    │ createSubAdmin()    │
│ fields     │    └────┬─────────────────┘
└─────────────┘         │
                        ▼
                   ┌──────────────┐
                   │ Success?     │
                   └──┬───────┬───┘
                      │       │
                    YES      NO
                      │       │
                      ▼       ▼
              ┌──────────┐ ┌──────────┐
              │ Success  │ │ Show     │
              │ message  │ │ error    │
              │ Navigate │ │ alert    │
              │ back     │ └──────────┘
              └──────────┘
```

---

## 🛡️ Security Checks

```
Authorization Check Flow:

Screen Load
  │
  ├─ Get current user from AuthContext
  ├─ Check user.role
  │  ├─ 'ADMIN'? ──✅──→ Load IAM
  │  ├─ 'SUPER_ADMIN'? ──✅──→ Load IAM
  │  ├─ 'SUB_ADMIN'? ──❌──→ Access Denied
  │  ├─ 'CUSTOMER'? ──❌──→ Access Denied
  │  └─ null? ──⏳──→ Wait for auth
  │
  └─ Show loading or error accordingly

Form Validation:

Full Name Input
  ├─ Type checking: string
  ├─ Empty check: trim() length > 0
  └─ Trim whitespace

Email Input
  ├─ Type checking: string
  ├─ Empty check: trim() length > 0
  └─ Format check: /^[^\s@]+@[^\s@]+\.[^\s@]+$/

Error Display
  ├─ Show error text under field
  ├─ Disable submit button
  └─ Clear errors on valid input
```

---

## 📊 API Response Patterns

### Success Response
```javascript
{
  status: "success",
  data: {
    id: "sub_admin_001",
    name: "John Manager",
    email: "john@cosmic.com",
    role: "SUB_ADMIN",
    status: "active"
  },
  message: "Operation successful"
}
```

### Error Response
```javascript
{
  status: "error",
  message: "Detailed error description",
  // No data field
}
```

### Permission Response
```javascript
{
  status: "success",
  data: {
    user: {
      id: "user_123",
      name: "John Manager",
      email: "john@cosmic.com"
    },
    permissions: {
      can_view_users: true,
      can_view_logs: true,
      can_manage_rings: false,
      can_block_ring: false,
      can_unblock_ring: false,
      can_view_payments: true
    }
  }
}
```

---

## 🎯 Navigation Routes

```
Stack Navigator
│
├─ AdminTabs
│  └─ Settings Screen
│     └─ Card onPress
│        └─ navigate('AdminAccessControl')
│
├─ AdminAccessControl ←────────┐
│  │                           │
│  ├─ Button onPress           │
│  │  └─ navigate('AddSubAdmin')
│  │                           │
│  └─ Button onPress           │
│     └─ navigate('PermissionDetail', { userId })
│
├─ AddSubAdmin ────────────────┐
│  │                           │
│  └─ Button onPress           │
│     └─ goBack() ──────────────┤
│                               │
├─ PermissionDetail            │
│  │                           │
│  └─ Button onPress           │
│     └─ goBack() ──────────────┘
```

---

## 📈 State Management Flow

```
AdminAccessControlScreen State

const [subAdmins, setSubAdmins] = useState([])
  ├─ Stores list of all sub-admins
  └─ Updated: On screen load, after create, after navigate back

const [loading, setLoading] = useState(true)
  ├─ Tracks if data is loading
  └─ Updated: On mount, during API calls

const [authorized, setAuthorized] = useState(false)
  ├─ Tracks if user is authorized
  └─ Updated: On role check

PermissionDetailScreen State

const [permissions, setPermissions] = useState(null)
  ├─ Stores current permission state
  └─ Updated: On load, when toggle clicked

const [changed, setChanged] = useState(false)
  ├─ Tracks if permissions have changed
  └─ Updated: When any toggle clicked, after save

const [saving, setSaving] = useState(false)
  ├─ Tracks if save is in progress
  └─ Updated: During API call
```

---

## ✨ UI States

```
AdminAccessControlScreen:
├─ Loading State
│  └─ Show ActivityIndicator
├─ Unauthorized State
│  └─ Show "Access Denied - Admin Only"
├─ Empty State
│  └─ Show "No sub-admins configured yet"
└─ Data State
   └─ Show list of sub-admins

AddSubAdminScreen:
├─ Empty Form State
│  └─ Both buttons clickable
├─ Validation Error State
│  └─ Show error messages, disable create
├─ Loading State
│  └─ Show loading, disable buttons
├─ Success State
│  └─ Show alert, navigate back
└─ Error State
   └─ Show error alert, keep form

PermissionDetailScreen:
├─ Loading State
│  └─ Show ActivityIndicator
├─ Loaded State
│  ├─ Show toggles
│  └─ "Save Changes" button hidden
├─ Changed State
│  └─ "Save Changes" button visible
├─ Saving State
│  └─ Show loading, disable buttons
└─ Success State
   └─ Show alert
```

---

## 🚀 Deployment Architecture

```
┌─────────────────────────────────────────┐
│      PRODUCTION DEPLOYMENT              │
├─────────────────────────────────────────┤
│                                          │
│  React Native App                       │
│  ├─ AdminAccessControlScreen            │
│  ├─ AddSubAdminScreen                   │
│  └─ PermissionDetailScreen              │
│         │                               │
│         ▼                               │
│  API Service (apiClient)                │
│  ├─ getSubAdmins()                      │
│  ├─ createSubAdmin()                    │
│  ├─ getAdminPermissions()               │
│  └─ updateAdminPermissions()            │
│         │                               │
│         ▼                               │
│  ┌─────────────────────────────┐        │
│  │   SUPABASE BACKEND          │        │
│  │                             │        │
│  │  Auth Service               │        │
│  │  ├─ Create users            │        │
│  │  ├─ Generate temp password  │        │
│  │  └─ Send emails             │        │
│  │                             │        │
│  │  PostgreSQL Database        │        │
│  │  ├─ profiles table          │        │
│  │  ├─ admin_permissions table │        │
│  │  └─ RLS policies            │        │
│  │                             │        │
│  │  Real-Time                  │        │
│  │  └─ Listen for changes      │        │
│  │                             │        │
│  └─────────────────────────────┘        │
│                                          │
└─────────────────────────────────────────┘
```

---

**Visual Guide Complete** ✅

For detailed implementation: See **IAM_SYSTEM_IMPLEMENTATION.md**
For quick reference: See **IAM_QUICK_REFERENCE.md**
