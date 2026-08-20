import React, { useState, useCallback } from 'react';
import { View, StyleSheet, ActivityIndicator, Text, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { format, parseISO } from 'date-fns';
import { getRingDetail, blockRing } from '../services/adminData';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { StatusBadge, InfoRow, SectionHeader } from '../components/Badge';
import AvatarInitials from '../components/AvatarInitials';
import { theme } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

export default function RingDetailsScreen({ route, navigation }) {
  const { ringId } = route.params;
  const { state } = useAuth();
  // Blocking a ring is super_admin only per the spec.
  const canBlock = state.user?.role === 'super_admin';
  const [ring, setRing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await getRingDetail(ringId);
    setRing(res.data);
    setLoadError(res.error?.message || null);
    setLoading(false);
  }, [ringId]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const handleSetStatus = (newStatus, label) => {
    Alert.alert(label, `Set this ring's status to "${newStatus}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Confirm',
        style: 'destructive',
        onPress: async () => {
          setBusy(true);
          const { error } = await blockRing(ringId, newStatus, `${label} by admin`);
          setBusy(false);
          if (error) { Alert.alert('Could not update ring', error.message); return; }
          load();
        },
      },
    ]);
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
        <Card error>
          <Text style={styles.errorText}>Ring not found{loadError ? `: ${loadError}` : '.'}</Text>
        </Card>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      {/* Identity — the one hero moment on this screen, echoing the ring's
          own device-card presence rather than a plain data row. */}
      <Card hero style={styles.heroCard}>
        <View style={styles.heroIconWrap}>
          <Ionicons name="radio-button-on" size={26} color="#FFFFFF" />
        </View>
        <Text style={styles.heroPrintedId}>{ring.printedId}</Text>
        <StatusBadge status={ring.status} size="md" />
      </Card>

      {canBlock && (
        <>
          <SectionHeader title="Block Ring" />
          <Card style={styles.blockActionsRow}>
            {ring.status === 'active' ? (
              <>
                <Button title="Temp Block" size="sm" variant="warning" disabled={busy} onPress={() => handleSetStatus('temporarily_blocked', 'Temporarily block')} style={{ flex: 1, marginRight: theme.spacing.sm }} />
                <Button title="Perm Block" size="sm" variant="danger" disabled={busy} onPress={() => handleSetStatus('permanently_blocked', 'Permanently block')} style={{ flex: 1 }} />
              </>
            ) : (
              <Button title="Reactivate" size="sm" variant="secondary" disabled={busy} onPress={() => handleSetStatus('active', 'Reactivate')} style={{ flex: 1 }} />
            )}
          </Card>
        </>
      )}

      <SectionHeader title="Ring Details" />
      <Card>
        <InfoRow label="Paired" value={ring.createdAt ? format(parseISO(ring.createdAt), 'MMM d, yyyy') : '—'} />
        <InfoRow label="Last Sync" value={ring.lastSync ? format(parseISO(ring.lastSync), 'MMM d, yyyy · h:mm a') : 'Never'} />
      </Card>

      <SectionHeader title="Owner" />
      <Card
        pressable
        onPress={() => navigation.navigate('UserDetails', { userId: ring.ownerId })}
      >
        <View style={styles.ownerRow}>
          <AvatarInitials name={ring.ownerName} imageUrl={ring.ownerAvatarUrl} size="lg" />
          <View style={styles.ownerInfo}>
            <Text style={styles.ownerName}>{ring.ownerName}</Text>
            {ring.ownerEmail && <Text style={styles.ownerMeta}>{ring.ownerEmail}</Text>}
          </View>
          <Ionicons name="chevron-forward" size={18} color={theme.colors.textTertiary} />
        </View>
      </Card>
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
    fontSize: theme.fonts.sizes.md,
    textAlign: 'center',
  },
  blockActionsRow: {
    flexDirection: 'row',
  },
  heroCard: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xxl,
    marginBottom: theme.spacing.xl,
  },
  heroIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.md,
  },
  heroPrintedId: {
    color: '#FFFFFF',
    fontSize: theme.fonts.sizes.xxl,
    fontWeight: '800',
    letterSpacing: 0.4,
    marginBottom: theme.spacing.md,
  },
  ownerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ownerInfo: {
    marginLeft: theme.spacing.md,
    flex: 1,
  },
  ownerName: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '700',
  },
  ownerMeta: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
    marginTop: 2,
  },
});
