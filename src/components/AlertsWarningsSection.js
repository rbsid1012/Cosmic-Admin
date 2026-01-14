import React from 'react';
import { View, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Card } from './Card';
import { Button } from './Button';
import { theme } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';

export const AlertsWarningsSection = ({ stats, navigation }) => {
  if (!stats) return null;

  const permanentlyBlockedRings = stats.rings?.permanently_blocked || 0;
  const suspendedUsers = stats.users?.suspended || 0;
  const paymentsDisabled = stats.payments?.disabled || 0;

  const hasAlerts = permanentlyBlockedRings > 0 || suspendedUsers > 0 || paymentsDisabled > 0;

  if (!hasAlerts) {
    return (
      <Card style={styles.container}>
        <View style={styles.noAlertsContainer}>
          <Ionicons name="checkmark-circle" size={48} color={theme.colors.success} />
          <Text style={styles.noAlertsTitle}>All Clear</Text>
          <Text style={styles.noAlertsText}>
            No critical alerts at this time
          </Text>
        </View>
      </Card>
    );
  }

  return (
    <View style={styles.container}>
      {/* Permanently Blocked Rings */}
      {permanentlyBlockedRings > 0 && (
        <Card error style={styles.alertCard}>
          <View style={styles.alertHeader}>
            <View style={styles.alertIconContainer}>
              <Ionicons name="ban" size={24} color={theme.colors.error} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.alertTitle}>Permanently Blocked Rings</Text>
              <Text style={styles.alertMessage}>
                {permanentlyBlockedRings} ring{permanentlyBlockedRings !== 1 ? 's' : ''} permanently blocked
              </Text>
            </View>
            <View style={styles.alertBadge}>
              <Text style={styles.alertBadgeText}>{permanentlyBlockedRings}</Text>
            </View>
          </View>
          <Button
            title="View Rings"
            onPress={() => navigation.navigate('RingTab')}
            variant="danger"
            size="sm"
            style={styles.alertButton}
          />
        </Card>
      )}

      {/* Suspended Users */}
      {suspendedUsers > 0 && (
        <Card warning style={styles.alertCard}>
          <View style={styles.alertHeader}>
            <View style={styles.alertIconContainer}>
              <Ionicons name="warning" size={24} color={theme.colors.warning} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.alertTitle}>Suspended Users</Text>
              <Text style={styles.alertMessage}>
                {suspendedUsers} user{suspendedUsers !== 1 ? 's' : ''} currently suspended
              </Text>
            </View>
            <View style={[styles.alertBadge, { backgroundColor: theme.colors.warning }]}>
              <Text style={styles.alertBadgeText}>{suspendedUsers}</Text>
            </View>
          </View>
          <Button
            title="View Users"
            onPress={() => navigation.navigate('ManageUsersTab')}
            variant="warning"
            size="sm"
            style={styles.alertButton}
          />
        </Card>
      )}

      {/* Payment-Disabled Accounts */}
      {paymentsDisabled > 0 && (
        <Card style={styles.alertCard}>
          <View style={styles.alertHeader}>
            <View style={styles.alertIconContainer}>
              <Ionicons name="card-outline" size={24} color={theme.colors.info} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.alertTitle}>Payment-Disabled Accounts</Text>
              <Text style={styles.alertMessage}>
                {paymentsDisabled} account{paymentsDisabled !== 1 ? 's' : ''} with payments disabled
              </Text>
            </View>
            <View style={[styles.alertBadge, { backgroundColor: theme.colors.info }]}>
              <Text style={styles.alertBadgeText}>{paymentsDisabled}</Text>
            </View>
          </View>
          <Button
            title="Manage Payments"
            onPress={() => navigation.navigate('ManageUsersTab')}
            variant="secondary"
            size="sm"
            style={styles.alertButton}
          />
        </Card>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: theme.spacing.lg,
  },
  noAlertsContainer: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xl,
  },
  noAlertsTitle: {
    fontSize: theme.fonts.sizes.lg,
    fontWeight: '700',
    color: theme.colors.success,
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.xs,
  },
  noAlertsText: {
    fontSize: theme.fonts.sizes.sm,
    color: theme.colors.textSecondary,
  },
  alertCard: {
    marginBottom: theme.spacing.md,
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  alertIconContainer: {
    width: 48,
    height: 48,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surfaceSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  alertTitle: {
    fontSize: theme.fonts.sizes.md,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xs,
  },
  alertMessage: {
    fontSize: theme.fonts.sizes.sm,
    color: theme.colors.textSecondary,
  },
  alertBadge: {
    backgroundColor: theme.colors.error,
    borderRadius: theme.radius.full,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: theme.spacing.sm,
  },
  alertBadgeText: {
    fontSize: theme.fonts.sizes.sm,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  alertButton: {
    marginTop: theme.spacing.sm,
  },
});
