import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { format, parseISO, formatDistanceToNow } from 'date-fns';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { SectionHeader, StatusBadge } from '../components/Badge';
import AvatarInitials from '../components/AvatarInitials';
import { theme } from '../theme/colors';
import { getAdmins, getAdminActivity } from '../services/adminData';

const formatAction = (action) => (action || 'unknown').split('_').map((w) => w[0]?.toUpperCase() + w.slice(1)).join(' ');

export default function AdminReportScreen({ route }) {
  const { adminId, adminName } = route.params || {};
  const [admin, setAdmin] = React.useState(null);
  const [activity, setActivity] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    const [adminsRes, activityRes] = await Promise.all([getAdmins(), getAdminActivity(adminId)]);
    const found = adminsRes.data?.find((a) => a.userId === adminId);
    setAdmin(found || null);
    setActivity(activityRes.data);
    setLoadError(adminsRes.error?.message || activityRes.error?.message || null);
    setLoading(false);
  }, [adminId]);

  useFocusEffect(React.useCallback(() => { load(); }, [load]));

  const actionCounts = React.useMemo(() => {
    const counts = {};
    for (const row of activity) counts[row.action] = (counts[row.action] || 0) + 1;
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [activity]);

  if (loading) {
    return (
      <ScreenWrapper>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      {loadError && (
        <Card error style={{ marginBottom: theme.spacing.md }}>
          <Text style={styles.errorText}>Couldn't load live data: {loadError}</Text>
        </Card>
      )}

      <Card>
        <View style={styles.header}>
          <AvatarInitials name={admin?.name || adminName} imageUrl={admin?.avatarUrl} size="xl" highlight />
          <View style={styles.headerInfo}>
            <Text style={styles.name}>{admin?.name || adminName || 'Admin'}</Text>
            <Text style={styles.email}>{admin?.email}</Text>
            {admin && (
              <View style={styles.headerBadges}>
                <StatusBadge status={admin.isActive ? 'active' : 'inactive'} size="sm" />
              </View>
            )}
          </View>
        </View>
      </Card>

      <View style={styles.quadGrid}>
        <Card hero style={styles.statCard}>
          <Text style={[styles.statLabel, styles.statLabelHero]}>Role</Text>
          <Text style={[styles.statValueSmall, styles.statValueHero]} numberOfLines={1}>{admin?.role || '—'}</Text>
        </Card>
        <Card style={styles.statCard}>
          <Text style={styles.statLabel}>Total Actions</Text>
          <Text style={styles.statValue}>{activity.length}</Text>
        </Card>
        <Card style={styles.statCard}>
          <Text style={styles.statLabel}>Last Active</Text>
          <Text style={styles.statValueSmall} numberOfLines={1}>
            {admin?.lastActive ? formatDistanceToNow(parseISO(admin.lastActive), { addSuffix: true }) : 'Never'}
          </Text>
        </Card>
        <Card style={styles.statCard}>
          <Text style={styles.statLabel}>Admin Since</Text>
          <Text style={styles.statValueSmall} numberOfLines={1}>
            {admin?.createdAt ? format(parseISO(admin.createdAt), 'MMM d, yyyy') : '—'}
          </Text>
        </Card>
      </View>

      {actionCounts.length > 0 && (
        <>
          <SectionHeader title="Action Breakdown" />
          <Card style={{ marginBottom: theme.spacing.md }}>
            {actionCounts.map(([action, count]) => (
              <View key={action} style={styles.breakdownRow}>
                <Text style={styles.breakdownLabel}>{formatAction(action)}</Text>
                <Text style={styles.breakdownValue}>{count}</Text>
              </View>
            ))}
          </Card>
        </>
      )}

      <SectionHeader title="Recent Activity" subtitle={`${activity.length} logged`} />
      {activity.length === 0 ? (
        <Card>
          <Text style={styles.emptyText}>No activity logged for this admin yet.</Text>
        </Card>
      ) : (
        activity.map((row) => (
          <Card key={row.id} style={styles.activityCard}>
            <Text style={styles.activityAction}>{formatAction(row.action)}</Text>
            {row.details?.description && (
              <Text style={styles.activityDetail}>{row.details.description}</Text>
            )}
            <Text style={styles.activityTime}>
              {row.created_at ? format(parseISO(row.created_at), 'MMM d, yyyy · h:mm a') : ''}
            </Text>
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
    paddingTop: theme.spacing.xxxl,
  },
  errorText: {
    color: theme.colors.error,
    fontSize: theme.fonts.sizes.sm,
  },
  header: {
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
  headerBadges: {
    flexDirection: 'row',
    marginTop: theme.spacing.sm,
  },
  quadGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  statCard: {
    width: '47%',
    alignItems: 'flex-start',
  },
  statLabel: {
    fontSize: theme.fonts.sizes.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.sm,
  },
  statValue: {
    fontSize: theme.fonts.sizes.xxxl,
    fontWeight: '900',
    letterSpacing: -0.5,
    color: theme.colors.textPrimary,
  },
  statValueSmall: {
    fontSize: theme.fonts.sizes.md,
    fontWeight: '800',
    color: theme.colors.textPrimary,
  },
  statLabelHero: { color: 'rgba(255,255,255,0.85)' },
  statValueHero: { color: '#fff' },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  breakdownLabel: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.sm,
  },
  breakdownValue: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
    fontWeight: '700',
  },
  emptyText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
    textAlign: 'center',
  },
  activityCard: {},
  activityAction: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '700',
  },
  activityDetail: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
    marginTop: theme.spacing.xs,
  },
  activityTime: {
    color: theme.colors.textTertiary,
    fontSize: theme.fonts.sizes.xs,
    marginTop: theme.spacing.sm,
  },
});
