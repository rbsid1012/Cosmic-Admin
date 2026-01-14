import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator, ScrollView, Text, Alert } from 'react-native';
import { apiClient } from '../services/api';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { StatusBadge, InfoRow, SectionHeader } from '../components/Badge';
import { AdminActionDialog } from '../components/AdminActionDialog';
import { theme } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';

export default function UserDetailsScreen({ route, navigation }) {
  const { userId, user: initialUser } = route.params;
  const [user, setUser] = useState(initialUser);
  const [loading, setLoading] = useState(!initialUser);
  const [showActionDialog, setShowActionDialog] = useState(false);
  const [currentAction, setCurrentAction] = useState(null);

  useEffect(() => {
    if (!initialUser) {
      loadUserDetails();
    }
  }, []);

  const loadUserDetails = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getUserById(userId);
      setUser(response.data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load user details');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = (actionType) => {
    setCurrentAction({
      type: actionType,
      data: {
        userId: user.id,
        userName: user.name,
      },
    });
    setShowActionDialog(true);
  };

  const handleActionSuccess = async (result) => {
    Alert.alert('Success', 'Action completed successfully');
    await loadUserDetails(); // Reload user details
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (!user) {
    return (
      <ScreenWrapper>
        <Text style={styles.errorText}>User not found</Text>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      {/* User Info */}
      <SectionHeader title="User Information" />
      <Card>
        <InfoRow label="Name" value={user.name} />
        <InfoRow label="Email" value={user.email} copyable />
        <InfoRow label="Phone" value={user.phoneNumber} />
        <InfoRow label="Status" value={<StatusBadge status={user.status} size="sm" />} />
        <InfoRow label="Joined" value={new Date(user.registeredAt).toLocaleDateString()} />
        <InfoRow label="Last Login" value={new Date(user.lastLogin).toLocaleDateString()} />
      </Card>

      {/* Ring Info */}
      <SectionHeader title="Assigned Ring" />
      <Card pressable onPress={() => navigation.navigate('RingDetails', { ringId: user.ring.id, ring: user.ring })}>
        <InfoRow label="Model" value={user.ring.model} />
        <InfoRow label="Serial" value={user.ring.serialNumber} copyable />
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Status</Text>
          <StatusBadge status={user.ring.status} size="sm" />
        </View>
        <InfoRow label="Blocked By" value={user.ring.blockedBy || 'Not blocked'} />
        <Text style={styles.linkText}>Tap to view full ring details →</Text>
      </Card>

      {/* Wallet Info */}
      <SectionHeader title="Wallet & Transactions" />
      <Card>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Wallet Status</Text>
          <StatusBadge status={user.wallet.status} size="sm" />
        </View>
        <InfoRow label="Balance" value={`$${user.wallet.balance.toFixed(2)}`} />
        <InfoRow label="Daily Limit" value={`$${user.wallet.dailyLimit}`} />
        <InfoRow label="Monthly Limit" value={`$${user.wallet.monthlyLimit}`} />
        <InfoRow label="Total Transactions" value={user.wallet.transactions.toString()} />
      </Card>

      {/* Admin Actions */}
      <SectionHeader title="Admin Actions" />

      <Card warning style={{ marginBottom: theme.spacing.md }}>
        <View style={styles.securityNotice}>
          <Ionicons name="shield-checkmark" size={20} color={theme.colors.warning} />
          <Text style={styles.securityText}>
            All actions require password + OTP verification
          </Text>
        </View>
      </Card>

      {user.status === 'active' ? (
        <Button
          title="Block User Account"
          onPress={() => handleAction('block_user')}
          variant="warning"
          style={{ marginBottom: theme.spacing.md }}
        />
      ) : (
        <Button
          title="Unblock User Account"
          onPress={() => handleAction('unblock_user')}
          variant="success"
          style={{ marginBottom: theme.spacing.md }}
        />
      )}

      {user.wallet.status === 'enabled' ? (
        <Button
          title="Disable User Payments"
          onPress={() => handleAction('disable_payment')}
          variant="danger"
          style={{ marginBottom: theme.spacing.md }}
        />
      ) : (
        <Button
          title="Enable User Payments"
          onPress={() => handleAction('enable_payment')}
          variant="success"
          style={{ marginBottom: theme.spacing.md }}
        />
      )}

      <AdminActionDialog
        visible={showActionDialog}
        onClose={() => setShowActionDialog(false)}
        actionType={currentAction?.type}
        actionData={currentAction?.data}
        onSuccess={handleActionSuccess}
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
  errorText: {
    color: theme.colors.error,
    fontSize: theme.fonts.sizes.lg,
    textAlign: 'center',
  },
  infoRow: {
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
    fontWeight: '500',
  },
  linkText: {
    color: theme.colors.primary,
    fontSize: theme.fonts.sizes.sm,
    marginTop: theme.spacing.md,
    fontStyle: 'italic',
  },
  securityNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  securityText: {
    fontSize: theme.fonts.sizes.sm,
    color: theme.colors.textSecondary,
    fontWeight: '600',
    flex: 1,
  },
});
