import React, { useState, useCallback } from 'react';
import { View, StyleSheet, ActivityIndicator, Text } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { format, parseISO } from 'date-fns';
import { getRingDetail } from '../services/adminData';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { StatusBadge, InfoRow, SectionHeader } from '../components/Badge';
import AvatarInitials from '../components/AvatarInitials';
import { theme } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';

export default function RingDetailsScreen({ route, navigation }) {
  const { ringId } = route.params;
  const [ring, setRing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await getRingDetail(ringId);
    setRing(res.data);
    setLoadError(res.error?.message || null);
    setLoading(false);
  }, [ringId]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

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
