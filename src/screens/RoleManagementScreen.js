import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { TextField } from '../components/TextField';
import { SectionHeader, Badge } from '../components/Badge';
import { theme } from '../theme/colors';
import { useAuth } from '../context/AuthContext';

const DEFAULT_ROLES = [
  'super_admin',
  'co_admin',
  'sub_admin',
  'e_summit_admin',
];

const INITIAL_ADMINS = [
  { id: 'admin_super', name: 'Super Admin', email: 'super@cosmic.io', role: 'super_admin' },
  { id: 'admin_co', name: 'Co Admin', email: 'coadmin@cosmic.io', role: 'co_admin' },
  { id: 'admin_sub', name: 'Sub Admin', email: 'subadmin@cosmic.io', role: 'sub_admin' },
  { id: 'admin_es', name: 'E-Summit Admin', email: 'esummit@cosmic.io', role: 'e_summit_admin' },
];

const formatRole = (role) => {
  const safeRole = role || '';
  return safeRole.split('_').map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(' ');
};

export default function RoleManagementScreen() {
  const { hasRole, canAssignRole } = useAuth();
  const isSuperAdmin = hasRole?.('super_admin');

  const [roles, setRoles] = React.useState(DEFAULT_ROLES);
  const [admins, setAdmins] = React.useState(INITIAL_ADMINS);
  const [newRole, setNewRole] = React.useState('');

  const handleAddRole = () => {
    const roleValue = (newRole || '').trim().toLowerCase?.();
    if (!roleValue) return;
    if (roles.includes(roleValue)) return;
    setRoles((prev) => [...prev, roleValue]);
    setNewRole('');
  };

  const handleRemoveRole = (roleValue) => {
    if (!isSuperAdmin) return;
    if (DEFAULT_ROLES.includes(roleValue)) return;
    setRoles((prev) => prev.filter((role) => role !== roleValue));
    setAdmins((prev) => prev.map((admin) => (
      admin?.role === roleValue ? { ...admin, role: 'sub_admin' } : admin
    )));
  };

  const handleAssignRole = (adminId, roleValue) => {
    if (!canAssignRole?.(roleValue)) return;
    setAdmins((prev) => prev.map((admin) => (
      admin?.id === adminId ? { ...admin, role: roleValue } : admin
    )));
  };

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
      <SectionHeader title="Role Management" subtitle="Create and assign admin roles" />

      <Card>
        <Text style={styles.sectionTitle}>Create Role</Text>
        <TextField
          label="Role Name"
          value={newRole}
          onChangeText={setNewRole}
          placeholder="e.g. audit_admin"
        />
        <Button title="Add Role" onPress={handleAddRole} />
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Available Roles</Text>
        <View style={styles.roleGrid}>
          {roles.map((role) => (
            <View key={role} style={styles.roleItem}>
              <Badge text={formatRole(role)} color={theme.colors.mutedBronze} />
              {!DEFAULT_ROLES.includes(role) && (
                <Button
                  title="Remove"
                  variant="danger"
                  size="sm"
                  onPress={() => handleRemoveRole(role)}
                  style={styles.removeButton}
                />
              )}
            </View>
          ))}
        </View>
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Assign Roles</Text>
        {admins.map((admin) => (
          <View key={admin?.id} style={styles.adminRow}>
            <View style={styles.adminInfo}>
              <Text style={styles.adminName}>{admin?.name || 'Admin'}</Text>
              <Text style={styles.adminEmail}>{admin?.email || ''}</Text>
              <Text style={styles.adminRole}>Current: {formatRole(admin?.role || 'sub_admin')}</Text>
            </View>
            <View style={styles.roleActions}>
              {roles.map((role) => (
                <Button
                  key={`${admin?.id}_${role}`}
                  title={formatRole(role)}
                  size="sm"
                  variant={admin?.role === role ? 'success' : 'secondary'}
                  onPress={() => handleAssignRole(admin?.id, role)}
                  disabled={!canAssignRole?.(role)}
                  style={styles.roleButton}
                />
              ))}
            </View>
          </View>
        ))}
      </Card>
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
    gap: theme.spacing.md,
  },
  roleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  removeButton: {
    paddingHorizontal: theme.spacing.md,
  },
  adminRow: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingTop: theme.spacing.md,
    marginTop: theme.spacing.md,
  },
  adminInfo: {
    marginBottom: theme.spacing.md,
  },
  adminName: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '600',
  },
  adminEmail: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
  },
  adminRole: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
    marginTop: theme.spacing.xs,
  },
  roleActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  roleButton: {
    marginRight: theme.spacing.sm,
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
