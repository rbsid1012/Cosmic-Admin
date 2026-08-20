import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { TextField } from '../components/TextField';
import { SectionHeader, Badge, StatusBadge } from '../components/Badge';
import AvatarInitials from '../components/AvatarInitials';
import { theme } from '../theme/colors';
import { useAuth } from '../context/AuthContext';
import { getAdmins, searchProfileByEmail, appointAdmin, getDomains } from '../services/adminData';

const ROLES = ['super_admin', 'sub_admin', 'domain_admin'];

const formatRole = (role) => {
  const safeRole = role || '';
  return safeRole.split('_').map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(' ');
};

// Real appoint flow: search an existing account by email (promotion only —
// the anon-key client can't create brand-new logins), pick a role the
// caller is allowed to grant, pick a domain if that role is domain_admin.
// appoint_admin() re-validates all of this server-side; this screen never
// writes platform_admins directly.
function AppointAdminForm({ callerRole, onAppointed }) {
  const [email, setEmail] = React.useState('');
  const [searching, setSearching] = React.useState(false);
  const [found, setFound] = React.useState(null);
  const [searchError, setSearchError] = React.useState(null);
  const [selectedRole, setSelectedRole] = React.useState(null);
  const [domains, setDomains] = React.useState([]);
  const [selectedDomainId, setSelectedDomainId] = React.useState(null);
  const [appointing, setAppointing] = React.useState(false);

  const assignableRoles = ROLES.filter((r) => {
    if (callerRole === 'super_admin') return r === 'sub_admin' || r === 'domain_admin';
    if (callerRole === 'sub_admin') return r === 'domain_admin';
    return false;
  });

  React.useEffect(() => {
    if (selectedRole === 'domain_admin' && domains.length === 0) {
      getDomains().then((res) => setDomains(res.data));
    }
  }, [selectedRole]);

  const handleSearch = async () => {
    setSearching(true);
    setSearchError(null);
    setFound(null);
    const { data, error } = await searchProfileByEmail(email);
    setSearching(false);
    if (error) { setSearchError(error.message); return; }
    if (!data) { setSearchError('No account found with that email.'); return; }
    setFound(data);
  };

  const handleAppoint = async () => {
    if (!found || !selectedRole) return;
    if (selectedRole === 'domain_admin' && !selectedDomainId) {
      Alert.alert('Choose a domain', 'A domain is required when appointing a domain admin.');
      return;
    }
    setAppointing(true);
    const { error } = await appointAdmin(found.user_id, selectedRole, selectedRole === 'domain_admin' ? selectedDomainId : null);
    setAppointing(false);
    if (error) { Alert.alert('Could not appoint admin', error.message); return; }
    Alert.alert('Success', `${found.full_name || found.email} is now a ${formatRole(selectedRole)}.`);
    setEmail(''); setFound(null); setSelectedRole(null); setSelectedDomainId(null);
    onAppointed?.();
  };

  if (assignableRoles.length === 0) return null;

  return (
    <Card style={{ marginBottom: theme.spacing.lg }}>
      <SectionHeader title="Appoint an Admin" subtitle="Promotes an existing account — they must already have signed up." />

      <TextField
        label="Account email"
        value={email}
        onChangeText={setEmail}
        placeholder="person@example.com"
        keyboardType="email-address"
      />
      <Button title={searching ? 'Searching…' : 'Find Account'} onPress={handleSearch} loading={searching} disabled={!email.trim()} variant="secondary" />

      {searchError && <Text style={styles.errorText}>{searchError}</Text>}

      {found && (
        <View style={{ marginTop: theme.spacing.lg }}>
          <View style={styles.foundRow}>
            <AvatarInitials name={found.full_name || found.email} size="md" />
            <View style={{ marginLeft: theme.spacing.md }}>
              <Text style={styles.foundName}>{found.full_name || 'Unnamed'}</Text>
              <Text style={styles.foundEmail}>{found.email}</Text>
            </View>
          </View>

          <Text style={styles.roleLabel}>Grant role</Text>
          <View style={styles.roleGrid}>
            {assignableRoles.map((r) => (
              <Button
                key={r}
                title={formatRole(r)}
                onPress={() => setSelectedRole(r)}
                variant={selectedRole === r ? 'primary' : 'secondary'}
                size="sm"
                style={{ marginRight: theme.spacing.sm, marginBottom: theme.spacing.sm }}
              />
            ))}
          </View>

          {selectedRole === 'domain_admin' && (
            <View style={{ marginTop: theme.spacing.md }}>
              <Text style={styles.roleLabel}>Domain</Text>
              {domains.length === 0 ? (
                <Text style={styles.errorText}>No domains yet — create one first.</Text>
              ) : (
                <View style={styles.roleGrid}>
                  {domains.map((d) => (
                    <Button
                      key={d.id}
                      title={d.name}
                      onPress={() => setSelectedDomainId(d.id)}
                      variant={selectedDomainId === d.id ? 'primary' : 'secondary'}
                      size="sm"
                      style={{ marginRight: theme.spacing.sm, marginBottom: theme.spacing.sm }}
                    />
                  ))}
                </View>
              )}
            </View>
          )}

          {selectedRole && (
            <Button
              title={appointing ? 'Appointing…' : `Appoint as ${formatRole(selectedRole)}`}
              onPress={handleAppoint}
              loading={appointing}
              style={{ marginTop: theme.spacing.md }}
            />
          )}
        </View>
      )}
    </Card>
  );
}

export default function RoleManagementScreen() {
  const { state } = useAuth();
  const navigation = useNavigation();
  const role = state.user?.role;
  const canAppoint = role === 'super_admin' || role === 'sub_admin';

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

  if (!canAppoint) {
    return (
      <ScreenWrapper>
        <Card>
          <Text style={styles.deniedTitle}>Access Restricted</Text>
          <Text style={styles.deniedText}>Role management is limited to super and sub admins.</Text>
        </Card>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      <SectionHeader title="Role Management" subtitle="Super Admin → Sub Admin → Domain Admin" />

      <AppointAdminForm callerRole={role} onAppointed={load} />

      {role === 'super_admin' && (
        <Button
          title="Manage Domains"
          onPress={() => navigation.navigate('Domains')}
          variant="secondary"
          style={{ marginBottom: theme.spacing.lg }}
        />
      )}
      {role === 'sub_admin' && (
        <Button
          title="View Domains"
          onPress={() => navigation.navigate('Domains')}
          variant="secondary"
          style={{ marginBottom: theme.spacing.lg }}
        />
      )}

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
  roleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  roleLabel: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.sm,
    fontWeight: '700',
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  listHeaderRow: {
    marginTop: theme.spacing.sm,
  },
  errorText: {
    color: theme.colors.error,
    fontSize: theme.fonts.sizes.sm,
    marginTop: theme.spacing.sm,
  },
  foundRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  foundName: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '700',
  },
  foundEmail: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.xs,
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
