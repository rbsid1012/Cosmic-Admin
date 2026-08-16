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
import DomainsScreen from '../screens/DomainsScreen';
import DomainDetailScreen from '../screens/DomainDetailScreen';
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
import ReadersScreen from '../screens/ReadersScreen';
import ReaderDetailScreen from '../screens/ReaderDetailScreen';
import ProducthonSettingsScreen from '../screens/ProducthonSettingsScreen';
import ProducthonEconomyScreen from '../screens/ProducthonEconomyScreen';
import ChatModerationScreen from '../screens/ChatModerationScreen';
import ShopCatalogScreen from '../screens/ShopCatalogScreen';
import SendNotificationScreen from '../screens/SendNotificationScreen';
import ComplaintsScreen from '../screens/ComplaintsScreen';
import WorkshopCodesScreen from '../screens/WorkshopCodesScreen';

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
              name="Domains"
              component={DomainsScreen}
              options={{
                headerTitle: () => <CustomHeader title="Domains" />,
              }}
            />
            <Stack.Screen
              name="DomainDetail"
              component={DomainDetailScreen}
              options={{
                headerTitle: () => <CustomHeader title="Domain" />,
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
              name="Readers"
              component={ReadersScreen}
              options={{
                headerTitle: () => <CustomHeader title="Readers" />,
              }}
            />
            <Stack.Screen
              name="ReaderDetail"
              component={ReaderDetailScreen}
              options={{
                headerTitle: () => <CustomHeader title="Reader Detail" />,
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
              name="ProducthonEconomy"
              component={ProducthonEconomyScreen}
              options={{
                headerTitle: () => <CustomHeader title="Producthon Economy" />,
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
              name="SendNotification"
              component={SendNotificationScreen}
              options={{
                headerTitle: () => <CustomHeader title="Send Notification" />,
              }}
            />
            <Stack.Screen
              name="Complaints"
              component={ComplaintsScreen}
              options={{
                headerTitle: () => <CustomHeader title="Complaints" />,
              }}
            />
            <Stack.Screen
              name="WorkshopCodes"
              component={WorkshopCodesScreen}
              options={{
                headerTitle: () => <CustomHeader title="Workshop Codes" />,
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
