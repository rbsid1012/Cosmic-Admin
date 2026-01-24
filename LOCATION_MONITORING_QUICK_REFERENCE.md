# Location Monitoring - Quick Reference

## 🚀 Quick Start

### Access Location Monitoring
1. Login to Admin App
2. Navigate to **"Locations"** tab (bottom navigation)
3. See all active locations

---

## 📍 Location List Screen

### What You See
```
┌─────────────────────────────────┐
│ Search: Search locations...     │
├─────────────────────────────────┤
│ [All] [Zone A] [Zone B] [Zone C]│  ← Scroll horizontally
├─────────────────────────────────┤
│ 5 locations found               │
├─────────────────────────────────┤
│ ┌─ Main Gate                    │
│ │ Entrance Zone              🟢  │
│ │                                │
│ │ Total: 42  │ Active: 18  │ 2m │
│ │                                │
│ │ [gate]                         │
│ └─────────────────────────────────│
```

### Features
- **Search**: Type to filter by location or zone name
- **Zone Filter**: Tap zone chips to filter
- **Real-Time Updates**: Active user count updates automatically
- **Status Dot**: 
  - 🟢 Green = Active
  - ⚫ Gray = Idle
- **Tap to View**: Tap any location to see detailed view

---

## 👁️ Location Detail Screen

### What You See
```
┌──────────────────────────────────┐
│ ← Main Gate                      │
├──────────────────────────────────┤
│ Main Gate                        │
│ Entrance Zone                    │
├──────────────────────────────────┤
│ [gate]      9:00 - 23:59        │
├──────────────────────────────────┤
│ Total: 42          Active: 18   │
├──────────────────────────────────┤
│ Activity Type: [All] [Entry]... │
├──────────────────────────────────┤
│ Recent Activity                 5│
│ ┌──────────────────────────────┐ │
│ │ 2m ago                 ✓ SUC │ │
│ │ Masked User 1                │ │
│ │ ENTRY  ring_***2845          │ │
│ └──────────────────────────────┘ │ ← Green border = NEW
│ ┌──────────────────────────────┐ │
│ │ 5m ago                 ✓ SUC │ │
│ │ Masked User 2                │ │
│ │ PAYMENT  ring_***5612        │ │
│ └──────────────────────────────┘ │
```

### Key Features

#### 1. Header
- Location name (large)
- Zone name (secondary)

#### 2. Info Cards
- **Venue Type**: Badge showing gate/cafe/office/hostel/event
- **Active Hours**: Time window (e.g., 9:00 - 18:00)

#### 3. Statistics
- **Total Users Assigned**: Count of all users linked
- **Active Now**: Real-time count of currently active users

#### 4. Activity Filters
- **All**: Show all activities
- **Entry**: User entry events
- **Exit**: User exit events
- **Payment**: Payment transactions
- **Ring Used**: Ring scan events

#### 5. Activity Log
Each entry shows:
- **Time**: Relative (e.g., "2 minutes ago")
- **User Name**: Masked for privacy
- **Action**: Color-coded action type
- **Ring ID**: Masked ring identifier
- **Status**: 
  - ✓ = Success (green)
  - ✗ = Blocked (red)

### Real-Time Behavior
- New logs appear at top with **green border**
- Green border disappears after 5 seconds
- No refresh needed
- Updates happen automatically

---

## 🎯 How to Use

### View All Locations
1. Go to Locations tab
2. See all locations with active user counts
3. Locations update in real-time

### Filter by Zone
1. Tap zone chip (e.g., "Block A")
2. List shows only that zone
3. Tap "All" to see all zones again

### Search for Location
1. Type in search box
2. Results filter automatically
3. Clear search to see all again

### View Activity
1. Tap any location
2. See recent activity logs
3. Logs update in real-time

### Filter Activity by Type
1. On location detail screen
2. Tap activity type (e.g., "Entry")
3. Shows only that activity type
4. Tap "All" to see all activities

---

## 📊 Data Displayed

### Location Card Data
| Field | Shows |
|-------|-------|
| Name | Location/venue name |
| Zone | Area/zone name |
| Total Users | All users assigned |
| Active | Currently active users |
| Last Activity | Time since last activity |
| Status | Active/Idle indicator |
| Venue Type | Type badge (gate/cafe/etc) |

### Activity Log Data
| Field | Shows | Format |
|-------|-------|--------|
| Time | When action occurred | "2 minutes ago" |
| User | Who performed action | Masked (User A, B, C) |
| Action | What they did | ENTRY / EXIT / PAYMENT / RING USED |
| Ring | Which ring was used | Masked (ring_***2845) |
| Status | If successful | ✓ Success or ✗ Blocked |

---

## 🟢 Status Indicators

### Active Status
- **🟢 Green dot**: Location is active right now
- **⚫ Gray dot**: Location is idle (no recent activity)

### Activity Status
- **✓ Green**: Action completed successfully
- **✗ Red**: Action was blocked or failed

### Action Types
| Type | Meaning | Color |
|------|---------|-------|
| ENTRY | User entered location | Green |
| EXIT | User left location | Orange |
| PAYMENT | Payment at location | Blue |
| RING USED | Ring was scanned | Red |

---

## 🔒 Privacy Features

All data is **masked for privacy**:
- User names shown as: "Masked User A", "Masked User B", etc.
- Ring IDs shown as: "ring_***2845" (only last 4 digits)
- No personal information displayed

---

## 🔄 Real-Time Updates

### What Updates Automatically?
✅ Active user counts
✅ Activity logs
✅ Last activity timestamp
✅ Location status

### How Often?
- Updates happen instantly (production)
- Demo shows updates every 5-8 seconds
- No polling - true real-time

### What Does NOT Need Refresh?
- Tap "Locations" tab - already updated
- Open location detail - already updated
- Change filters - instant results
- NO refresh button needed

---

## 💡 Tips & Tricks

### Search Efficiently
- Search by location name: "Cafe" → finds "Cafe Ground Floor"
- Search by zone: "Block A" → finds all in Block A
- Clear search to reset

### Monitor Specific Zone
1. Tap zone filter
2. All locations filtered
3. Tap one for details
4. Watch real-time activity

### Find Suspicious Activity
1. Look for "✗ Blocked" status in logs
2. Blocked events show when ring/user is denied
3. Review blocked entries for security

### Check Peak Hours
1. View location detail
2. See active user count (updates in real-time)
3. Note when count peaks

---

## ⚙️ Settings & Configuration

### Change View
- **Locations tab**: Tap "Locations" in bottom navigation
- **Back to tabs**: Tap back arrow on detail screen

### No Admin Controls Here
- View-only interface
- Cannot edit location data
- Cannot delete users
- Cannot modify settings
- This is strict monitoring only

---

## 🚨 Common Scenarios

### Scenario 1: Monitor Main Gate
1. Go to Locations tab
2. Look for "Main Gate" location
3. Tap it
4. Watch activity logs in real-time
5. See entry/exit events as they happen

### Scenario 2: Check Cafe Activity
1. Filter by zone (if cafe in specific zone)
2. Or search for "Cafe"
3. Tap "Cafe Ground Floor"
4. Filter by "PAYMENT" to see transactions
5. Monitor payments in real-time

### Scenario 3: Find User Activity
1. Open any location detail
2. Browse activity logs
3. User names are masked (User A, B, C)
4. Cannot filter by user from this view
5. See all their actions at this location

### Scenario 4: Investigate Blocked Event
1. Open location detail
2. Look for "✗ Blocked" status in logs
3. Blocked indicates access denied or failed transaction
4. Review ring ID and timestamp
5. Cross-reference with user logs if needed

---

## 📱 Mobile Tips

### One-Handed Navigation
- Search box at top for quick filtering
- Scroll vertically for more locations/logs
- Scroll zone filters horizontally

### Performance
- App loads fast (optimized real-time updates)
- No lag when switching locations
- Smooth scrolling through logs

---

## 🔗 Related Screens

From Locations, you can:
- **Go to Ring Details**: Tap ring ID to see ring information
- **Go to User Details**: Links to user profile (if available)
- **Back to Dashboard**: Tap Home tab

---

## 🆘 Troubleshooting

### Not Seeing Updates?
- ✓ Check internet connection
- ✓ Restart location monitoring screen
- ✓ Verify Supabase is connected

### Location Not Showing?
- ✓ Check it's marked as active
- ✓ Refresh location list
- ✓ Verify location in database

### Logs Not Updating?
- ✓ Check real-time subscriptions
- ✓ Verify activity logs in database
- ✓ Check time filters/zone filters

---

## 📞 Support

For technical issues:
1. Check LOCATION_MONITORING_GUIDE.md for detailed docs
2. Review database schema
3. Verify Supabase configuration
4. Check logs in browser console

---

## Summary

**Location Monitoring is for**:
✅ Monitoring real physical locations
✅ Tracking who enters/exits where
✅ Recording all location-based activity
✅ Viewing in real-time
✅ Filtering by zone, time, activity type

**Location Monitoring is NOT for**:
❌ Editing location data
❌ Deleting users or logs
❌ Modifying personal settings
❌ Managing user accounts
❌ Blocking users (view-only monitoring)

**Remember**: This is STRICT MONITORING ONLY - view-only access to location activity data.
