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

const LogoutScreen = () => {
  const { signOut } = useAuth();

  React.useEffect(() => {
    const runLogout = async () => {
      try {
        await signOut?.();
      } catch (e) {
        console.error('Logout error:', e);
      }
    };

    runLogout();
  }, [signOut]);

  return null;
};

const Tab = createBottomTabNavigator();

const renderTabIcon = (iconName) => ({ color, size, focused }) => (
  <Ionicons name={iconName} size={size || 19} color={color || '#000'} />
);

export const AdminTabNavigator = () => {
  const { state } = useAuth();
  const role = state.user?.role?.toLowerCase?.() || '';
  const isSuperAdmin = role === 'super_admin';
  const isCoAdmin = role === 'co_admin';
  const isSubAdmin = role === 'sub_admin';
  const isESummitAdmin = role === 'e_summit_admin';

  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <AdminFloatingTabBar {...props} />}
    >
      {(isSuperAdmin || isCoAdmin || isSubAdmin) && (
        <Tab.Screen
          name="HomeTab"
          component={AdminDashboardScreen}
          options={{
            tabBarLabel: 'Dashboard',
            tabBarIcon: renderTabIcon('home'),
          }}
        />
      )}

      {(isSuperAdmin || isCoAdmin) && (
        <Tab.Screen
          name="ManageUsersTab"
          component={ManageUsersScreen}
          options={{
            tabBarLabel: 'Users',
            tabBarIcon: renderTabIcon('people'),
          }}
        />
      )}

      {(isSuperAdmin || isCoAdmin) && (
        <Tab.Screen
          name="RingTab"
          component={RingsListScreen}
          options={{
            tabBarLabel: 'Rings',
            tabBarIcon: renderTabIcon('radio-button-on'),
          }}
        />
      )}

      {(isSuperAdmin || isCoAdmin) && (
        <Tab.Screen
          name="TransactionsTab"
          component={PaymentsManagementScreen}
          options={{
            tabBarLabel: 'Transactions',
            tabBarIcon: renderTabIcon('cash-outline'),
          }}
        />
      )}

      {isSuperAdmin && (
        <Tab.Screen
          name="RoleManagementTab"
          component={RoleManagementScreen}
          options={{
            tabBarLabel: 'Role Mgmt',
            tabBarIcon: renderTabIcon('shield-checkmark'),
          }}
        />
      )}

      {(isSuperAdmin || isESummitAdmin) && (
        <Tab.Screen
          name="EventsTab"
          component={EventsScreen}
          options={{
            tabBarLabel: 'Events',
            tabBarIcon: renderTabIcon('calendar'),
          }}
        />
      )}

      {isESummitAdmin && (
        <Tab.Screen
          name="LogoutTab"
          component={LogoutScreen}
          options={{
            tabBarLabel: 'Logout',
            tabBarIcon: renderTabIcon('log-out'),
          }}
        />
      )}
    </Tab.Navigator>
  );
};
