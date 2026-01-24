import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../theme/colors';

// Screens
import AdminDashboardScreen from '../screens/AdminDashboardScreen';
import RingsListScreen from '../screens/RingsListScreen';
import ManageUsersScreen from '../screens/ManageUsersScreen';
import LocationsMonitoringScreen from '../screens/LocationsMonitoringScreen';

const Tab = createBottomTabNavigator();

export const AdminTabNavigator = () => {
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
      <Tab.Screen
        name="HomeTab"
        component={AdminDashboardScreen}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: renderTabIcon('home', 'home'),
        }}
      />
      <Tab.Screen
        name="LocationsTab"
        component={LocationsMonitoringScreen}
        options={{
          tabBarLabel: 'Locations',
          tabBarIcon: renderTabIcon('location', 'location'),
        }}
      />
      <Tab.Screen
        name="RingTab"
        component={RingsListScreen}
        options={{
          tabBarLabel: 'Ring',
          tabBarIcon: renderTabIcon('ring', 'radio-button-on'),
        }}
      />
      <Tab.Screen
        name="ManageUsersTab"
        component={ManageUsersScreen}
        options={{
          tabBarLabel: 'Manage Users',
          tabBarIcon: renderTabIcon('users', 'settings'),
        }}
      />
    </Tab.Navigator>
  );
};
