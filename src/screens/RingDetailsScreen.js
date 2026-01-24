import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator, Alert, Text } from 'react-native';
import { apiClient } from '../services/api';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { StatusBadge, InfoRow, SectionHeader } from '../components/Badge';
import { AdminActionDialog } from '../components/AdminActionDialog';
import { theme } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';

export default function RingDetailsScreen({ route, navigation }) {
  const { ringId, ring: initialRing } = route.params;
  const [ring, setRing] = useState(initialRing);
  const [loading, setLoading] = useState(!initialRing);
  const [showActionDialog, setShowActionDialog] = useState(false);
  const [currentAction, setCurrentAction] = useState(null);

  useEffect(() => {
    if (!initialRing) {
      loadRingDetails();
    }
  }, []);

  const loadRingDetails = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getRingById(ringId);
      setRing(response.data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load ring details');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = (actionType) => {
    setCurrentAction({
      type: actionType,
      data: {
        ringId: ring.id,
        ringSerial: ring.serialNumber,
      },
    });
    setShowActionDialog(true);
  };

  const handleActionSuccess = async (result) => {
    Alert.alert('Success', 'Action completed successfully');
    await loadRingDetails(); // Reload ring details
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (!ring) {
    return (
      <ScreenWrapper>
        <Text style={styles.errorText}>Ring not found</Text>
      </ScreenWrapper>
    );
  }

  const isBlocked = ring.status.includes('blocked');
  const isSuspended = ring.status === 'disabled' || ring.status === 'stolen';

  return (
    <ScreenWrapper>
      {/* Ring Info */}
      <SectionHeader title="Ring Information" />
      <Card>
        <InfoRow label="Model" value={ring.model} />
        <InfoRow label="Serial Number" value={ring.serialNumber} copyable />
        <InfoRow label="Firmware" value={ring.firmwareVersion} />
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Status</Text>
          <StatusBadge status={ring.status} size="sm" />
        </View>
        <InfoRow label="Battery" value={`${ring.battery}%`} />
        <InfoRow label="Last Sync" value={new Date(ring.lastSync).toLocaleString()} />
        <InfoRow label="Paired" value={new Date(ring.pairingDate).toLocaleDateString()} />
      </Card>

      {/* Owner Info */}
      {(ring.owner || ring.userName) && (
        <>
          <SectionHeader title="Current Owner" />
          <Card>
            <InfoRow label="Name" value={ring.owner?.name || ring.userName || 'N/A'} />
            <InfoRow label="Email" value={ring.owner?.email || ring.userEmail || 'N/A'} />
            <InfoRow label="User ID" value={ring.owner?.id || ring.userId || 'N/A'} copyable />
          </Card>
        </>
      )}

      {/* Capabilities */}
      {ring.capabilities && (
        <>
          <SectionHeader title="Capabilities" />
          <Card>
            <View style={styles.capabilityList}>
              <View style={styles.capabilityItem}>
                <Text style={styles.capabilityIcon}>
                  {ring.capabilities.nfc ? '✓' : '✗'}
                </Text>
                <Text style={styles.capabilityText}>NFC</Text>
              </View>
              <View style={styles.capabilityItem}>
                <Text style={styles.capabilityIcon}>
                  {ring.capabilities.ble ? '✓' : '✗'}
                </Text>
                <Text style={styles.capabilityText}>Bluetooth LE</Text>
              </View>
              <View style={styles.capabilityItem}>
                <Text style={styles.capabilityIcon}>
                  {ring.capabilities.payments ? '✓' : '✗'}
                </Text>
                <Text style={styles.capabilityText}>Payments</Text>
              </View>
              <View style={styles.capabilityItem}>
                <Text style={styles.capabilityIcon}>
                  {ring.capabilities.healthTracking ? '✓' : '✗'}
                </Text>
                <Text style={styles.capabilityText}>Health Tracking</Text>
              </View>
            </View>
          </Card>
        </>
      )}

      {/* Block History */}
      {ring.blockHistory && ring.blockHistory.length > 0 && (
        <>
          <SectionHeader title="Block History" />
          {ring.blockHistory.map((block, index) => (
            <Card key={index}>
              <InfoRow label="Action" value={block.action === 'blocked' ? '🔒 Blocked' : '🔓 Unblocked'} />
              <InfoRow label="By" value={block.by} />
              <InfoRow label="Reason" value={block.reason} />
              <InfoRow label="Date" value={new Date(block.timestamp).toLocaleString()} />
            </Card>
          ))}
        </>
      )}

      {/* Admin Override Actions */}
      <SectionHeader title="Admin Override Actions" />

      <Card warning style={{ marginBottom: theme.spacing.md }}>
        <View style={styles.securityNotice}>
          <Ionicons name="shield-checkmark" size={20} color={theme.colors.warning} />
          <Text style={styles.securityText}>
            All actions require password + OTP verification
          </Text>
        </View>
      </Card>

      {isBlocked && (
        <Button
          title="Force Unblock Ring (Admin Override)"
          onPress={() => handleAction('unblock_ring_force')}
          variant="success"
          style={{ marginBottom: theme.spacing.md }}
        />
      )}

      {!isBlocked && (
        <Button
          title="Temporarily Block Ring"
          onPress={() => handleAction('block_ring_temp')}
          variant="warning"
          style={{ marginBottom: theme.spacing.md }}
        />
      )}

      {!isSuspended && (
        <Button
          title="Permanently Block Ring"
          onPress={() => handleAction('block_ring_perm')}
          variant="danger"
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
  capabilityList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.lg,
  },
  capabilityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: '45%',
  },
  capabilityIcon: {
    fontSize: 18,
    fontWeight: '700',
    marginRight: theme.spacing.sm,
    width: 24,
    textAlign: 'center',
  },
  capabilityText: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.sm,
    fontWeight: '500',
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
