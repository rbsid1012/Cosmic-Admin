import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { SectionHeader, Badge, StatusBadge } from '../components/Badge';
import AvatarInitials from '../components/AvatarInitials';
import { theme } from '../theme/colors';
import { useAuth } from '../context/AuthContext';
import { getAdmins } from '../services/adminData';

const ROLES = ['super_admin', 'co_admin', 'sub_admin', 'e_summit_admin'];

const formatRole = (role) => {
  const safeRole = role || '';
  return safeRole.split('_').map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(' ');
};

export default function RoleManagementScreen() {
  const { hasRole } = useAuth();
  const navigation = useNavigation();
  const isSuperAdmin = hasRole?.('super_admin');

  const [admins, setAdmins] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    const res = await getAdmins();
    setAdmins(res.data);
    setLoadError(res.error?.message || null);
    setLoading(false);
  }, []);

  useFocusEffect(React.useCallback(() => { load(); }, [load]));

  if (!isSuperAdmin) {
    return (
      <ScreenWrapper>
        <Card>
          <Text style={styles.deniedTitle}>Access Restricted</Text>
          <Text style={styles.deniedText}>Role management is limited to super administrators.</Text>
        </Card>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      <SectionHeader title="Role Management" subtitle="Platform admin roles" />

      <Card>
        <Text style={styles.sectionTitle}>Available Roles</Text>
        <View style={styles.roleGrid}>
          {ROLES.map((role) => (
            <Badge key={role} text={formatRole(role)} color={theme.colors.mutedBronze} />
          ))}
        </View>
        <Text style={styles.roleNote}>
          Fixed by the platform_admins table's role constraint — new roles need a schema change, not a form.
        </Text>
      </Card>

      <View style={styles.listHeaderRow}>
        <SectionHeader title="Admins" subtitle={`${admins.length} account${admins.length !== 1 ? 's' : ''}`} />
      </View>

      {loadError && (
        <Card error style={{ marginBottom: theme.spacing.md }}>
          <Text style={styles.errorText}>Couldn't load live data: {loadError}</Text>
        </Card>
      )}

      {loading ? (
        <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: theme.spacing.lg }} />
      ) : (
        admins.map((admin) => (
          <Card
            key={admin.id}
            pressable
            onPress={() => navigation.navigate('AdminReport', { adminId: admin.userId, adminName: admin.name })}
            style={styles.adminRow}
          >
            <AvatarInitials name={admin.name} imageUrl={admin.avatarUrl} size="lg" />
            <View style={styles.adminInfo}>
              <Text style={styles.adminName}>{admin.name}</Text>
              <Text style={styles.adminEmail}>{admin.email}</Text>
              <Text style={styles.adminMeta}>{formatRole(admin.role)}</Text>
            </View>
            <StatusBadge status={admin.isActive ? 'active' : 'inactive'} size="sm" />
          </Card>
        ))
      )}
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '700',
    marginBottom: theme.spacing.md,
  },
  roleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  roleNote: {
    color: theme.colors.textTertiary,
    fontSize: theme.fonts.sizes.xs,
    marginTop: theme.spacing.md,
  },
  listHeaderRow: {
    marginTop: theme.spacing.sm,
  },
  errorText: {
    color: theme.colors.error,
    fontSize: theme.fonts.sizes.sm,
  },
  adminRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  adminInfo: {
    flex: 1,
    marginLeft: theme.spacing.md,
    marginRight: theme.spacing.sm,
  },
  adminName: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '700',
  },
  adminEmail: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.xs,
    marginTop: 2,
  },
  adminMeta: {
    color: theme.colors.textTertiary,
    fontSize: theme.fonts.sizes.xs,
    marginTop: 2,
  },
  deniedTitle: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.lg,
    fontWeight: '700',
    marginBottom: theme.spacing.sm,
  },
  deniedText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.md,
  },
});
