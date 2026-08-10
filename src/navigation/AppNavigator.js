import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { ActivityIndicator, View } from 'react-native';
import { theme } from '../theme/colors';
import CustomHeader from '../components/CustomHeader';
import { AdminTabNavigator } from './AdminTabNavigator';

// Screens
import AdminLoginScreen from '../screens/AdminLoginScreen';
import UserDetailsScreen from '../screens/UserDetailsScreen';
import RingDetailsScreen from '../screens/RingDetailsScreen';
import AdminLogsScreen from '../screens/AdminLogsScreen';
import CustomerLogsScreen from '../screens/CustomerLogsScreen';
import AdminAccessControlScreen from '../screens/AdminAccessControlScreen';
import AddSubAdminScreen from '../screens/AddSubAdminScreen';
import PermissionDetailScreen from '../screens/PermissionDetailScreen';
import SettingsScreen from '../screens/SettingsScreen';
import UsersListScreen from '../screens/UsersListScreen';
import RingsListScreen from '../screens/RingsListScreen';
import PaymentsManagementScreen from '../screens/PaymentsManagementScreen';
import LocationsMonitoringScreen from '../screens/LocationsMonitoringScreen';
import LocationDetailScreen from '../screens/LocationDetailScreen';
import AdminRosterScreen from '../screens/AdminRosterScreen';
import AdminReportScreen from '../screens/AdminReportScreen';
import WorkshopSlotsScreen from '../screens/WorkshopSlotsScreen';
import ReaderAssignmentScreen from '../screens/ReaderAssignmentScreen';
import ProducthonSettingsScreen from '../screens/ProducthonSettingsScreen';
import ChatModerationScreen from '../screens/ChatModerationScreen';
import ShopCatalogScreen from '../screens/ShopCatalogScreen';

const Stack = createNativeStackNavigator();

export const AppNavigator = () => {
  const { state } = useAuth();

  if (state.isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.background }}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: theme.colors.surfacePrimary,
            borderBottomColor: theme.colors.border,
            borderBottomWidth: 1,
          },
          headerTintColor: theme.colors.textPrimary,
          headerTitleStyle: {
            fontWeight: '600',
            fontSize: theme.fonts.sizes.lg,
          },
          headerTitleAlign: 'left',
          headerBackVisible: false,
          headerBackTitleVisible: false,
          headerLeft: () => null,
          cardStyle: { backgroundColor: theme.colors.background },
        }}
      >
        {state.user == null ? (
          // Authentication Stack
          <Stack.Group screenOptions={{ headerShown: false }}>
            <Stack.Screen name="AdminLogin" component={AdminLoginScreen} />
          </Stack.Group>
        ) : (
          // App Stack
          <Stack.Group>
            <Stack.Screen 
              name="AdminTabs" 
              component={AdminTabNavigator}
              options={{
                headerTitle: () => <CustomHeader title="COSMIC Admin" />,
              }}
            />
            <Stack.Screen 
              name="UsersList" 
              component={UsersListScreen}
              options={{
                headerTitle: () => <CustomHeader title="Users Management" />,
              }}
            />
            <Stack.Screen 
              name="RingsList" 
              component={RingsListScreen}
              options={{
                headerTitle: () => <CustomHeader title="Rings Management" />,
              }}
            />
            <Stack.Screen 
              name="PaymentsManagement" 
              component={PaymentsManagementScreen}
              options={{
                headerTitle: () => <CustomHeader title="Payments Management" />,
              }}
            />
            <Stack.Screen 
              name="UserDetails" 
              component={UserDetailsScreen}
              options={{
                headerTitle: () => <CustomHeader title="User Details" />,
              }}
            />
            <Stack.Screen 
              name="RingDetails" 
              component={RingDetailsScreen}
              options={{
                headerTitle: () => <CustomHeader title="Ring Details" />,
              }}
            />
            <Stack.Screen 
              name="AdminLogs" 
              component={AdminLogsScreen}
              options={{
                headerTitle: () => <CustomHeader title="Audit Logs" />,
              }}
            />
            <Stack.Screen 
              name="CustomerLogs" 
              component={CustomerLogsScreen}
              options={{
                headerTitle: () => <CustomHeader title="Customer Activity Logs" />,
              }}
            />
            <Stack.Screen 
              name="AdminAccessControl" 
              component={AdminAccessControlScreen}
              options={{
                headerTitle: () => <CustomHeader title="Admin Access Control" />,
              }}
            />
            <Stack.Screen 
              name="AddSubAdmin" 
              component={AddSubAdminScreen}
              options={{
                headerTitle: () => <CustomHeader title="Add Sub-Admin" />,
              }}
            />
            <Stack.Screen 
              name="PermissionDetail" 
              component={PermissionDetailScreen}
              options={{
                headerTitle: () => <CustomHeader title="Edit Permissions" />,
              }}
            />
            <Stack.Screen 
              name="Settings" 
              component={SettingsScreen}
              options={{
                headerTitle: () => <CustomHeader title="Admin Settings" />,
              }}
            />
            <Stack.Screen
              name="AdminRoster"
              component={AdminRosterScreen}
              options={{
                headerTitle: () => <CustomHeader title="Platform Admins" />,
              }}
            />
            <Stack.Screen
              name="AdminReport"
              component={AdminReportScreen}
              options={{
                headerTitle: () => <CustomHeader title="Admin Report" />,
              }}
            />
            <Stack.Screen
              name="WorkshopSlots"
              component={WorkshopSlotsScreen}
              options={{
                headerTitle: () => <CustomHeader title="Workshop Slots" />,
              }}
            />
            <Stack.Screen
              name="ReaderAssignment"
              component={ReaderAssignmentScreen}
              options={{
                headerTitle: () => <CustomHeader title="Assign Reader" />,
              }}
            />
            <Stack.Screen
              name="ProducthonSettings"
              component={ProducthonSettingsScreen}
              options={{
                headerTitle: () => <CustomHeader title="Producthon Settings" />,
              }}
            />
            <Stack.Screen
              name="ChatModeration"
              component={ChatModerationScreen}
              options={{
                headerTitle: () => <CustomHeader title="Chat Moderation" />,
              }}
            />
            <Stack.Screen
              name="ShopCatalog"
              component={ShopCatalogScreen}
              options={{
                headerTitle: () => <CustomHeader title="Shop Catalog" />,
              }}
            />
            <Stack.Screen
              name="LocationsMonitoring"
              component={LocationsMonitoringScreen}
              options={{
                headerShown: false,
              }}
            />
            <Stack.Screen 
              name="LocationDetail" 
              component={LocationDetailScreen}
              options={{
                headerShown: false,
              }}
            />
          </Stack.Group>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
