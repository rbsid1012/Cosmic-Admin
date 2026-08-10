import React, { useState, useCallback } from 'react';
import { View, StyleSheet, ActivityIndicator, Text } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { format, parseISO } from 'date-fns';
import { getUserDetail } from '../services/adminData';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { InfoRow, SectionHeader, StatusBadge } from '../components/Badge';
import AvatarInitials from '../components/AvatarInitials';
import { theme } from '../theme/colors';

export default function UserDetailsScreen({ route }) {
  const { userId } = route.params;
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await getUserDetail(userId);
    setUser(res.data);
    setLoadError(res.error?.message || null);
    setLoading(false);
  }, [userId]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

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
