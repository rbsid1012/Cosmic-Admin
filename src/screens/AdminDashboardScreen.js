import React, { useState } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { getDashboardStats, getAdmins } from '../services/adminData';
import { useAuth } from '../context/AuthContext';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { SectionHeader } from '../components/Badge';
import { AlertsWarningsSection } from '../components/AlertsWarningsSection';
import AvatarInitials from '../components/AvatarInitials';
import { theme } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';

export default function AdminDashboardScreen() {
  const [stats, setStats] = useState(null);
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const { state, signOut } = useAuth();
  const navigation = useNavigation();

  useFocusEffect(
    React.useCallback(() => {
      loadDashboardData();
    }, [])
  );

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [statsData, adminsRes] = await Promise.all([getDashboardStats(), getAdmins()]);
      if (statsData.errors?.length) {
        console.warn('Dashboard stats partial load errors:', statsData.errors);
      }
      if (adminsRes.error) console.warn('Failed to load admins:', adminsRes.error);
      setStats(statsData);
      setAdmins(adminsRes.data);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (e) {
      console.error('Logout error:', e);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  const otherAdmins = admins.filter((a) => a.userId !== state.user?.authUserId);

  return (
    <ScreenWrapper scrollable>
      {/* Admin Info */}
      <Card>
        <View style={styles.adminHeader}>
          <View style={styles.adminHeaderLeft}>
            <AvatarInitials name={state.user?.name} imageUrl={state.user?.avatarUrl} size="lg" highlight />
            <View style={styles.adminHeaderText}>
              <Text style={styles.adminName}>Welcome, {state.user?.name}</Text>
              <Text style={styles.adminRole}>Role: {state.user?.role}</Text>
              <Text style={styles.adminEmail}>{state.user?.email}</Text>
            </View>
          </View>
          <Button
            title="Logout"
            onPress={handleLogout}
            variant="danger"
            size="sm"
          />
        </View>
      </Card>

      {/* Quick Actions — 2x2 quad */}
      <SectionHeader title="Quick Actions" subtitle="Fast access to common tasks" />

      <View style={styles.quadGrid}>
        <TouchableOpacity
          onPress={() => navigation.jumpTo?.('ManageUsersTab') || navigation.navigate?.('ManageUsersTab')}
          style={styles.quadTile}
        >
          <View style={[styles.actionIconChip, { backgroundColor: `${theme.colors.primary}22` }]}>
            <Ionicons name="people" size={26} color={theme.colors.primary} />
          </View>
          <Text style={styles.actionLabel}>Manage Users</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.jumpTo?.('RingTab') || navigation.navigate?.('RingTab')}
          style={styles.quadTile}
        >
          <View style={[styles.actionIconChip, { backgroundColor: `${theme.colors.info}22` }]}>
            <Ionicons name="radio-button-on" size={26} color={theme.colors.info} />
          </View>
          <Text style={styles.actionLabel}>Manage Rings</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.navigate?.('AdminLogs')}
          style={styles.quadTile}
        >
          <View style={[styles.actionIconChip, { backgroundColor: `${theme.colors.warning}22` }]}>
            <Ionicons name="list" size={26} color={theme.colors.warning} />
          </View>
          <Text style={styles.actionLabel}>View Logs</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={loadDashboardData} style={styles.quadTile}>
          <View style={[styles.actionIconChip, { backgroundColor: `${theme.colors.success}22` }]}>
            <Ionicons name="refresh" size={26} color={theme.colors.success} />
          </View>
          <Text style={styles.actionLabel}>Refresh</Text>
        </TouchableOpacity>

        {state.user?.role === 'super_admin' && (
          <TouchableOpacity onPress={() => navigation.jumpTo?.('PlacesTab') || navigation.navigate?.('PlacesTab')} style={styles.quadTile}>
            <View style={[styles.actionIconChip, { backgroundColor: `${theme.colors.info}22` }]}>
              <Ionicons name="hardware-chip" size={26} color={theme.colors.info} />
            </View>
            <Text style={styles.actionLabel}>Places & Readers</Text>
          </TouchableOpacity>
        )}

        {state.user?.role === 'super_admin' && (
          <TouchableOpacity onPress={() => navigation.navigate?.('ProducthonEconomy')} style={styles.quadTile}>
            <View style={[styles.actionIconChip, { backgroundColor: `${theme.colors.primary}22` }]}>
              <Ionicons name="trophy" size={26} color={theme.colors.primary} />
            </View>
            <Text style={styles.actionLabel}>Skill Points</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Alerts & Warnings */}
      <SectionHeader
        title="Alerts & Warnings"
        subtitle="Critical system notifications"
      />
      <AlertsWarningsSection stats={stats} navigation={navigation} />

      {/* Admins roster preview */}
      <View style={styles.listHeaderRow}>
        <View style={styles.listHeaderTitle}>
          <SectionHeader title="Admins" subtitle={`${admins.length} platform admin${admins.length !== 1 ? 's' : ''}`} />
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('AdminRoster')}>
          <Text style={styles.seeMoreText}>See all →</Text>
        </TouchableOpacity>
      </View>
      {otherAdmins.length === 0 ? (
        <Card>
          <Text style={styles.emptyText}>No other admins yet.</Text>
        </Card>
      ) : (
        <View style={styles.adminRow}>
          {otherAdmins.slice(0, 4).map((admin) => (
            <TouchableOpacity
              key={admin.id}
              style={styles.adminChip}
              onPress={() => navigation.navigate('AdminReport', { adminId: admin.userId, adminName: admin.name })}
            >
              <AvatarInitials name={admin.name} imageUrl={admin.avatarUrl} size="lg" />
              <Text style={styles.adminChipName} numberOfLines={1}>{admin.name}</Text>
              <Text style={styles.adminChipRole} numberOfLines={1}>{admin.role}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Stats Overview — 4-quad grid */}
      <SectionHeader title="System Overview" subtitle="Live from Supabase" />

      {stats && (
        <View style={styles.quadGrid}>
          <Card hero style={styles.statCard}>
            <Text style={[styles.statLabel, styles.statLabelHero]}>Total Users</Text>
            <Text style={[styles.statValue, styles.statValueHero]}>{stats.totalUsers}</Text>
            <Text style={[styles.statMeta, styles.statMetaHero]}>Registered profiles</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>Total Rings</Text>
            <Text style={styles.statValue}>{stats.totalRings}</Text>
            <Text style={styles.statMeta}>{stats.ringsActive} active</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>Wallet Balance</Text>
            <Text style={styles.statValue}>${stats.totalWalletBalance.toFixed(2)}</Text>
            <Text style={styles.statMeta}>Across all wallets</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>Transactions</Text>
            <Text style={styles.statValue}>{stats.totalTransactions}</Text>
            <Text style={styles.statMeta}>All time</Text>
          </Card>
        </View>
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
  adminHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  adminHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  adminHeaderText: {
    marginLeft: theme.spacing.md,
    flexShrink: 1,
  },
  adminName: {
    fontSize: theme.fonts.sizes.lg,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xs,
  },
  adminRole: {
    fontSize: theme.fonts.sizes.sm,
    color: theme.colors.primary,
    fontWeight: '600',
    marginBottom: theme.spacing.xs,
  },
  adminEmail: {
    fontSize: theme.fonts.sizes.sm,
    color: theme.colors.textSecondary,
  },
  quadGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  statCard: {
    width: '47%',
    alignItems: 'center',
    paddingVertical: theme.spacing.lg,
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
    color: theme.colors.primary,
    marginBottom: theme.spacing.xs,
  },
  statMeta: {
    fontSize: theme.fonts.sizes.xs,
    color: theme.colors.textTertiary,
  },
  statLabelHero: {
    color: 'rgba(255,255,255,0.85)',
  },
  statValueHero: {
    color: '#fff',
  },
  statMetaHero: {
    color: 'rgba(255,255,255,0.65)',
  },
  quadTile: {
    width: '47%',
    backgroundColor: theme.colors.surfaceSecondary,
    borderRadius: theme.radius.lg,
    paddingVertical: theme.spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
    minHeight: 100,
  },
  actionIconChip: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.xs,
  },
  actionLabel: {
    fontSize: theme.fonts.sizes.sm,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    textAlign: 'center',
    marginTop: theme.spacing.sm,
  },
  listHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  listHeaderTitle: {
    flex: 1,
    marginRight: theme.spacing.md,
  },
  seeMoreText: {
    color: theme.colors.primary,
    fontSize: theme.fonts.sizes.sm,
    fontWeight: '700',
    marginTop: 2,
  },
  emptyText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
    textAlign: 'center',
  },
  adminRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  adminChip: {
    alignItems: 'center',
    width: 80,
  },
  adminChipName: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.xs,
    fontWeight: '700',
    marginTop: theme.spacing.xs,
    textAlign: 'center',
  },
  adminChipRole: {
    color: theme.colors.textTertiary,
    fontSize: 10,
    textAlign: 'center',
  },
});
