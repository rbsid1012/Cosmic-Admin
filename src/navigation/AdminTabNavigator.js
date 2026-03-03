import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../theme/colors';
import { useAuth } from '../context/AuthContext';

// Screens
import AdminDashboardScreen from '../screens/AdminDashboardScreen';
import RingsListScreen from '../screens/RingsListScreen';
import ManageUsersScreen from '../screens/ManageUsersScreen';
import PaymentsManagementScreen from '../screens/PaymentsManagementScreen';
import RoleManagementScreen from '../screens/RoleManagementScreen';
import ESummitDashboard from '../screens/ESummitDashboard';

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

export const AdminTabNavigator = () => {
  const { state } = useAuth();
  const role = state.user?.role?.toLowerCase?.() || '';
  const isSuperAdmin = role === 'super_admin';
  const isCoAdmin = role === 'co_admin';
  const isSubAdmin = role === 'sub_admin';
  const isESummitAdmin = role === 'e_summit_admin';
  const safeTabConfig = {
    screenOptions: {
      headerShown: false,
      tabBarActiveTintColor: theme.colors.primary || '#007AFF',
      tabBarInactiveTintColor: theme.colors.textSecondary || '#999',
      tabBarStyle: {
        backgroundColor: theme.colors.surfacePrimary || '#fff',
        borderTopColor: theme.colors.border || '#ddd',
        borderTopWidth: 1,
        paddingBottom: 8,
        paddingTop: 8,
        height: 60,
      },
      tabBarLabelStyle: {
        fontSize: theme.fonts?.sizes?.xs || 12,
        fontWeight: '600',
      },
    },
  };

  const renderTabIcon = (name, iconName) => {
    return ({ color, size }) => {
      try {
        return <Ionicons name={iconName} size={size || 24} color={color || '#000'} />;
      } catch (e) {
        console.warn(`Icon render error for ${name}:`, e);
        return <Ionicons name="help-circle" size={size || 24} color={color || '#000'} />;
      }
    };
  };

  return (
    <Tab.Navigator screenOptions={safeTabConfig.screenOptions}>
      {(isSuperAdmin || isCoAdmin || isSubAdmin) && (
        <Tab.Screen
          name="HomeTab"
          component={AdminDashboardScreen}
          options={{
            tabBarLabel: 'Dashboard',
            tabBarIcon: renderTabIcon('home', 'home'),
          }}
        />
      )}

      {(isSuperAdmin || isCoAdmin) && (
        <Tab.Screen
          name="ManageUsersTab"
          component={ManageUsersScreen}
          options={{
            tabBarLabel: 'Users',
            tabBarIcon: renderTabIcon('users', 'people'),
          }}
        />
      )}

      {(isSuperAdmin || isCoAdmin) && (
        <Tab.Screen
          name="RingTab"
          component={RingsListScreen}
          options={{
            tabBarLabel: 'Rings',
            tabBarIcon: renderTabIcon('ring', 'radio-button-on'),
          }}
        />
      )}

      {(isSuperAdmin || isCoAdmin) && (
        <Tab.Screen
          name="TransactionsTab"
          component={PaymentsManagementScreen}
          options={{
            tabBarLabel: 'Transactions',
            tabBarIcon: renderTabIcon('cash', 'cash-outline'),
          }}
        />
      )}

      {isSuperAdmin && (
        <Tab.Screen
          name="RoleManagementTab"
          component={RoleManagementScreen}
          options={{
            tabBarLabel: 'Role Mgmt',
            tabBarIcon: renderTabIcon('roles', 'shield-checkmark'),
          }}
        />
      )}

      {(isSuperAdmin || isESummitAdmin) && (
        <Tab.Screen
          name="ESummitDashboardTab"
          component={ESummitDashboard}
          options={{
            tabBarLabel: 'E-Summit',
            tabBarIcon: renderTabIcon('esummit', 'analytics'),
          }}
        />
      )}

      {isESummitAdmin && (
        <Tab.Screen
          name="LogoutTab"
          component={LogoutScreen}
          options={{
            tabBarLabel: 'Logout',
            tabBarIcon: renderTabIcon('logout', 'log-out'),
          }}
        />
      )}

    </Tab.Navigator>
  );
};
