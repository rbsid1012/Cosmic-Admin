import React, { useState, useCallback } from 'react';
import { View, StyleSheet, ActivityIndicator, Text, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { format, parseISO } from 'date-fns';
import { getUserDetail, getUserAccessBlocks, blockUserAccess, unblockUserAccess } from '../services/adminData';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { InfoRow, SectionHeader, StatusBadge, Badge } from '../components/Badge';
import AvatarInitials from '../components/AvatarInitials';
import { theme } from '../theme/colors';
import { useAuth } from '../context/AuthContext';

export default function UserDetailsScreen({ route }) {
  const { userId } = route.params;
  const { state } = useAuth();
  // Blocking a user's platform-wide access is super_admin only — matches
  // the spec's Super Admin bullet; sub_admin explicitly "cannot block any
  // user or remove people from org."
  const canBlock = state.user?.role === 'super_admin';
  const [user, setUser] = useState(null);
  const [blocks, setBlocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const [res, blocksRes] = await Promise.all([getUserDetail(userId), getUserAccessBlocks(userId)]);
    setUser(res.data);
    setBlocks(blocksRes.data);
    setLoadError(res.error?.message || null);
    setLoading(false);
  }, [userId]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const activeBlock = blocks.find((b) => !b.organization_id);

  const handleBlock = () => {
    Alert.alert('Block access', `Block ${user.name}'s access to the platform?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Block',
        style: 'destructive',
        onPress: async () => {
          setBusy(true);
          const { error } = await blockUserAccess(userId, { reason: 'Blocked by admin' });
          setBusy(false);
          if (error) { Alert.alert('Could not block', error.message); return; }
          load();
        },
      },
    ]);
  };

  const handleUnblock = async () => {
    if (!activeBlock) return;
    setBusy(true);
    const { error } = await unblockUserAccess(activeBlock.id);
    setBusy(false);
    if (error) { Alert.alert('Could not unblock', error.message); return; }
    load();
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
        <Card error>
          <Text style={styles.errorText}>User not found{loadError ? `: ${loadError}` : '.'}</Text>
        </Card>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      <Card>
        <View style={styles.headerRow}>
          <AvatarInitials name={user.name} imageUrl={user.avatarUrl} size="xl" highlight />
          <View style={styles.headerInfo}>
            <Text style={styles.name}>{user.name}</Text>
            <Text style={styles.email}>{user.email}</Text>
          </View>
        </View>
      </Card>

      {canBlock && (
        <>
          <SectionHeader title="Access" />
          <Card>
            <View style={styles.accessRow}>
              {activeBlock ? (
                <Badge text="Blocked" color={theme.colors.error} />
              ) : (
                <Badge text="Access OK" color={theme.colors.success} />
              )}
              {activeBlock ? (
                <Button title={busy ? '…' : 'Unblock'} size="sm" variant="secondary" onPress={handleUnblock} disabled={busy} />
              ) : (
                <Button title={busy ? '…' : 'Block Access'} size="sm" variant="danger" onPress={handleBlock} disabled={busy} />
              )}
            </View>
            {activeBlock?.reason && <Text style={styles.blockReason}>Reason: {activeBlock.reason}</Text>}
          </Card>
        </>
      )}

      <SectionHeader title="User Information" />
      <Card>
        <InfoRow label="Email" value={user.email} copyable />
        <InfoRow label="Phone" value={user.phone || 'Not set'} />
        <InfoRow label="Joined" value={user.createdAt ? format(parseISO(user.createdAt), 'MMM d, yyyy') : '—'} />
      </Card>

      <SectionHeader title="Wallet" />
      <Card>
        <InfoRow label="Balance" value={`$${Number(user.balance || 0).toFixed(2)}`} />
      </Card>

      <SectionHeader title={`Rings (${user.rings.length})`} />
      {user.rings.length === 0 ? (
        <Card>
          <Text style={styles.emptyText}>No ring paired.</Text>
        </Card>
      ) : (
        user.rings.map((ring) => (
          <Card key={ring.id} style={styles.ringRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.ringId}>{ring.printedId}</Text>
              {ring.lastSync && (
                <Text style={styles.ringMeta}>Last sync: {format(parseISO(ring.lastSync), 'MMM d, yyyy')}</Text>
              )}
            </View>
            <StatusBadge status={ring.status} size="sm" />
          </Card>
        ))
      )}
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
  accessRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  blockReason: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
    marginTop: theme.spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerInfo: {
    marginLeft: theme.spacing.md,
    flex: 1,
  },
  name: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.lg,
    fontWeight: '800',
  },
  email: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
    marginTop: 2,
  },
  emptyText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
    textAlign: 'center',
  },
  ringRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ringId: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '700',
  },
  ringMeta: {
    color: theme.colors.textTertiary,
    fontSize: theme.fonts.sizes.xs,
    marginTop: 2,
  },
});
