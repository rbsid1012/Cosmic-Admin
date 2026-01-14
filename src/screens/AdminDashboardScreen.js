import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { apiClient } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { SectionHeader } from '../components/Badge';
import { AlertsWarningsSection } from '../components/AlertsWarningsSection';
import { theme } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';

export default function AdminDashboardScreen() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { state, signOut } = useAuth();
  const navigation = useNavigation();

  useFocusEffect(
    React.useCallback(() => {
      loadDashboardStats();
    }, [])
  );

  const loadDashboardStats = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getDashboardStats();
      setStats(response.data);
    } catch (error) {
      console.error('Failed to load dashboard stats:', error);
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

  return (
    <ScreenWrapper scrollable>
      {/* Admin Info */}
      <Card>
        <View style={styles.adminHeader}>
          <View>
            <Text style={styles.adminName}>Welcome, {state.user?.name}</Text>
            <Text style={styles.adminRole}>Role: {state.user?.role}</Text>
            <Text style={styles.adminEmail}>{state.user?.email}</Text>
          </View>
          <Button
            title="Logout"
            onPress={handleLogout}
            variant="danger"
            size="sm"
          />
        </View>
      </Card>

      {/* Quick Actions - MOVED TO TOP */}
      <SectionHeader title="Quick Actions" subtitle="Fast access to common tasks" />

      <View style={styles.actionsGrid}>
        <TouchableOpacity
          onPress={() => {
            try {
              navigation.jumpTo?.('ManageUsersTab') || navigation.navigate?.('ManageUsersTab');
            } catch (e) {
              console.warn('Navigation error:', e);
            }
          }}
          style={styles.actionButton}
        >
          <Ionicons name="people" size={32} color={theme.colors.primary} />
          <Text style={styles.actionLabel}>Manage Users</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            try {
              navigation.jumpTo?.('RingTab') || navigation.navigate?.('RingTab');
            } catch (e) {
              console.warn('Navigation error:', e);
            }
          }}
          style={styles.actionButton}
        >
          <Ionicons name="radio-button-on" size={32} color={theme.colors.info} />
          <Text style={styles.actionLabel}>Manage Rings</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.actionsGrid}>
        <TouchableOpacity
          onPress={() => {
            try {
              navigation.navigate?.('AdminLogs') || navigation.push?.('AdminLogs');
            } catch (e) {
              console.warn('Navigation error:', e);
            }
          }}
          style={styles.actionButton}
        >
          <Ionicons name="list" size={32} color={theme.colors.warning} />
          <Text style={styles.actionLabel}>View Logs</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            try {
              loadDashboardStats();
            } catch (e) {
              console.warn('Refresh error:', e);
            }
          }}
          style={styles.actionButton}
        >
          <Ionicons name="refresh" size={32} color={theme.colors.success} />
          <Text style={styles.actionLabel}>Refresh</Text>
        </TouchableOpacity>
      </View>

      {/* Alerts & Warnings - NEW SECTION */}
      <SectionHeader 
        title="Alerts & Warnings" 
        subtitle="Critical system notifications"
      />
      
      <AlertsWarningsSection stats={stats} navigation={navigation} />

      {/* Stats Grid */}
      <SectionHeader title="System Overview" subtitle="Last updated: Just now" />

      {stats && (
        <View>
          {/* Users Stats */}
          <Text style={styles.statsGroupTitle}>Users</Text>
          <View style={styles.statsGrid}>
            <Card style={styles.statCard}>
              <Text style={styles.statLabel}>Total Users</Text>
              <Text style={styles.statValue}>{stats.users.total}</Text>
              <Text style={styles.statMeta}>All time</Text>
            </Card>
            <Card style={styles.statCard}>
              <Text style={styles.statLabel}>Active</Text>
              <Text style={[styles.statValue, { color: theme.colors.success }]}>
                {stats.users.active}
              </Text>
              <Text style={styles.statMeta}>
                {((stats.users.active / stats.users.total) * 100).toFixed(0)}%
              </Text>
            </Card>
          </View>

          <View style={styles.statsGrid}>
            <Card style={styles.statCard}>
              <Text style={styles.statLabel}>Suspended</Text>
              <Text style={[styles.statValue, { color: theme.colors.warning }]}>
                {stats.users.suspended}
              </Text>
              <Text style={styles.statMeta}>Pending review</Text>
            </Card>
            <Card style={styles.statCard}>
              <Text style={styles.statLabel}>Inactive</Text>
              <Text style={[styles.statValue, { color: theme.colors.inactive }]}>
                {stats.users.inactive}
              </Text>
              <Text style={styles.statMeta}>No recent activity</Text>
            </Card>
          </View>

          {/* Rings Stats */}
          <Text style={styles.statsGroupTitle}>Rings</Text>
          <View style={styles.statsGrid}>
            <Card style={styles.statCard}>
              <Text style={styles.statLabel}>Total Rings</Text>
              <Text style={styles.statValue}>{stats.rings.total}</Text>
              <Text style={styles.statMeta}>Paired & Active</Text>
            </Card>
            <Card style={styles.statCard}>
              <Text style={styles.statLabel}>Active</Text>
              <Text style={[styles.statValue, { color: theme.colors.success }]}>
                {stats.rings.active}
              </Text>
              <Text style={styles.statMeta}>
                {((stats.rings.active / stats.rings.total) * 100).toFixed(0)}%
              </Text>
            </Card>
          </View>

          <View style={styles.statsGrid}>
            <Card style={styles.statCard}>
              <Text style={styles.statLabel}>Blocked</Text>
              <Text style={[styles.statValue, { color: theme.colors.warning }]}>
                {stats.rings.temporarily_blocked}
              </Text>
              <Text style={styles.statMeta}>Temporarily</Text>
            </Card>
            <Card style={styles.statCard}>
              <Text style={styles.statLabel}>Stolen</Text>
              <Text style={[styles.statValue, { color: theme.colors.error }]}>
                {stats.rings.stolen}
              </Text>
              <Text style={styles.statMeta}>Reported</Text>
            </Card>
          </View>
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
  statsGroupTitle: {
    fontSize: theme.fonts.sizes.lg,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginTop: theme.spacing.xl,
    marginBottom: theme.spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  statCard: {
    flex: 1,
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
    fontWeight: '700',
    color: theme.colors.primary,
    marginBottom: theme.spacing.xs,
  },
  statMeta: {
    fontSize: theme.fonts.sizes.xs,
    color: theme.colors.textTertiary,
  },
  alertIcon: {
    fontSize: 24,
    marginRight: theme.spacing.md,
  },
  alertRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  alertTitle: {
    fontSize: theme.fonts.sizes.md,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xs,
  },
  alertMessage: {
    fontSize: theme.fonts.sizes.sm,
    color: theme.colors.textSecondary,
  },
  actionsGrid: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  actionButton: {
    flex: 1,
    backgroundColor: theme.colors.surfaceSecondary,
    borderRadius: theme.radius.lg,
    paddingVertical: theme.spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
    minHeight: 100,
  },
  actionIcon: {
    fontSize: 32,
    marginBottom: theme.spacing.sm,
  },
  actionLabel: {
    fontSize: theme.fonts.sizes.sm,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    textAlign: 'center',
    marginTop: theme.spacing.sm,
  },
});
