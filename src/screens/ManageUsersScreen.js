import React from 'react';
import { View, StyleSheet, Text, TouchableOpacity, ScrollView } from 'react-native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { theme } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';

export default function ManageUsersScreen({ navigation }) {
  const menuItems = [
    {
      id: 'users',
      title: 'Users List',
      subtitle: 'View and manage all user accounts',
      icon: 'people',
      screen: 'UsersList',
      color: theme.colors.primary,
    },
    {
      id: 'rings',
      title: 'Rings List',
      subtitle: 'Monitor and control all COSMIC rings',
      icon: 'radio-button-on',
      screen: 'RingsList',
      color: theme.colors.info,
    },
    {
      id: 'payments',
      title: 'Payments Management',
      subtitle: 'Control user payment capabilities',
      icon: 'card',
      screen: 'PaymentsManagement',
      color: theme.colors.success,
    },
    {
      id: 'logs',
      title: 'Audit Logs',
      subtitle: 'Review system and admin activity',
      icon: 'list',
      screen: 'AdminLogs',
      color: theme.colors.warning,
    },
    {
      id: 'settings',
      title: 'Admin Settings',
      subtitle: 'Configure system settings',
      icon: 'settings',
      screen: 'Settings',
      color: theme.colors.textSecondary,
    },
  ];

  const renderMenuItem = (item) => (
    <TouchableOpacity
      key={item.id}
      onPress={() => navigation.navigate(item.screen)}
      style={styles.menuItem}
    >
      <Card style={styles.menuCard}>
        <View style={styles.menuContent}>
          <View style={[styles.iconContainer, { backgroundColor: item.color + '20' }]}>
            <Ionicons name={item.icon} size={28} color={item.color} />
          </View>
          <View style={styles.menuText}>
            <Text style={styles.menuTitle}>{item.title}</Text>
            <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={theme.colors.textTertiary} />
        </View>
      </Card>
    </TouchableOpacity>
  );

  return (
    <ScreenWrapper scrollable>
      <View style={styles.header}>
        <Text style={styles.title}>Manage Users</Text>
        <Text style={styles.subtitle}>
          Enterprise-level controls for user and ring management
        </Text>
      </View>

      <Card warning style={styles.warningCard}>
        <View style={styles.warningContent}>
          <Ionicons name="warning" size={24} color={theme.colors.warning} />
          <View style={{ flex: 1, marginLeft: theme.spacing.md }}>
            <Text style={styles.warningTitle}>Security Notice</Text>
            <Text style={styles.warningText}>
              All critical actions require admin password re-authentication and OTP verification.
            </Text>
          </View>
        </View>
      </Card>

      <View style={styles.menuContainer}>
        {menuItems.map(renderMenuItem)}
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: theme.spacing.lg,
  },
  title: {
    fontSize: theme.fonts.sizes.xxl,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    fontSize: theme.fonts.sizes.sm,
    color: theme.colors.textSecondary,
  },
  warningCard: {
    marginBottom: theme.spacing.xl,
  },
  warningContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  warningTitle: {
    fontSize: theme.fonts.sizes.md,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xs,
  },
  warningText: {
    fontSize: theme.fonts.sizes.sm,
    color: theme.colors.textSecondary,
    lineHeight: 20,
  },
  menuContainer: {
    gap: theme.spacing.md,
  },
  menuItem: {
    marginBottom: theme.spacing.md,
  },
  menuCard: {
    padding: 0,
  },
  menuContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.lg,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: theme.radius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  menuText: {
    flex: 1,
  },
  menuTitle: {
    fontSize: theme.fonts.sizes.md,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xs,
  },
  menuSubtitle: {
    fontSize: theme.fonts.sizes.sm,
    color: theme.colors.textSecondary,
    lineHeight: 18,
  },
});
