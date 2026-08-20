import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import AdminFloatingTabBar from './AdminFloatingTabBar';

// Screens
import AdminDashboardScreen from '../screens/AdminDashboardScreen';
import RingsListScreen from '../screens/RingsListScreen';
import ManageUsersScreen from '../screens/ManageUsersScreen';
import PaymentsManagementScreen from '../screens/PaymentsManagementScreen';
import RoleManagementScreen from '../screens/RoleManagementScreen';
import EventsScreen from '../screens/EventsScreen';
import PlacesScreen from '../screens/PlacesScreen';

const Tab = createBottomTabNavigator();

const renderTabIcon = (iconName) => ({ color, size, focused }) => (
  <Ionicons name={iconName} size={size || 19} color={color || '#000'} />
);

// 3-tier hierarchy: super_admin > sub_admin > domain_admin. A domain_admin
// gets a scoped subset of Users/Rings/etc via that screen's own query
// (admin_can_view_user() RLS already restricts the rows), not a separate
// tab — same tabs, narrower data.
export const AdminTabNavigator = () => {
  const { state } = useAuth();
  const role = state.user?.role?.toLowerCase?.() || '';
  const isSuperAdmin = role === 'super_admin';
  const isSubAdmin = role === 'sub_admin';
  const isDomainAdmin = role === 'domain_admin';
  const isStaffAdmin = isSuperAdmin || isSubAdmin;

  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <AdminFloatingTabBar {...props} />}
    >
      {(isStaffAdmin || isDomainAdmin) && (
        <Tab.Screen
          name="HomeTab"
          component={AdminDashboardScreen}
          options={{
            tabBarLabel: 'Dashboard',
            tabBarIcon: renderTabIcon('home'),
          }}
        />
      )}

      {isStaffAdmin && (
        <Tab.Screen
          name="ManageUsersTab"
          component={ManageUsersScreen}
          options={{
            tabBarLabel: 'Users',
            tabBarIcon: renderTabIcon('people'),
          }}
        />
      )}

      {isStaffAdmin && (
        <Tab.Screen
          name="RingTab"
          component={RingsListScreen}
          options={{
            tabBarLabel: 'Rings',
            tabBarIcon: renderTabIcon('radio-button-on'),
          }}
        />
      )}

      {isStaffAdmin && (
        <Tab.Screen
          name="TransactionsTab"
          component={PaymentsManagementScreen}
          options={{
            tabBarLabel: 'Transactions',
            tabBarIcon: renderTabIcon('cash-outline'),
          }}
        />
      )}

      {isStaffAdmin && (
        <Tab.Screen
          name="RoleManagementTab"
          component={RoleManagementScreen}
          options={{
            tabBarLabel: 'Role Mgmt',
            tabBarIcon: renderTabIcon('shield-checkmark'),
          }}
        />
      )}

      {isSuperAdmin && (
        <Tab.Screen
          name="EventsTab"
          component={EventsScreen}
          options={{
            tabBarLabel: 'Events',
            tabBarIcon: renderTabIcon('calendar'),
          }}
        />
      )}

      {/* Places (physical locations) + the access readers assigned to
          them — adding/removing places and (re)assigning readers is
          super_admin only, same gating as Events. */}
      {isSuperAdmin && (
        <Tab.Screen
          name="PlacesTab"
          component={PlacesScreen}
          options={{
            tabBarLabel: 'Places',
            tabBarIcon: renderTabIcon('location'),
          }}
        />
      )}
    </Tab.Navigator>
  );
};
