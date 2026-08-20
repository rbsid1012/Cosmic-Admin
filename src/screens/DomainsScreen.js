import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { TextField } from '../components/TextField';
import { SectionHeader } from '../components/Badge';
import { theme } from '../theme/colors';
import { useAuth } from '../context/AuthContext';
import { getDomains, createDomain } from '../services/adminData';

// Super/sub admins create domains (user groups) here and appoint each
// domain's domain_admin from the domain's own detail screen. create_admin_domain()
// re-validates the caller server-side (supabase_migration_admin_appoint.sql).
export default function DomainsScreen() {
  const { state } = useAuth();
  const navigation = useNavigation();
  const canCreate = state.user?.role === 'super_admin' || state.user?.role === 'sub_admin';

  const [domains, setDomains] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState(null);
  const [name, setName] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [creating, setCreating] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    const { data, error } = await getDomains();
    setDomains(data);
    setLoadError(error?.message || null);
    setLoading(false);
  }, []);

  useFocusEffect(React.useCallback(() => { load(); }, [load]));

  const handleCreate = async () => {
    if (!name.trim()) return;
    setCreating(true);
    const { error } = await createDomain(name.trim(), description.trim() || null);
    setCreating(false);
    if (error) { Alert.alert('Could not create domain', error.message); return; }
    setName(''); setDescription('');
    load();
  };

  return (
    <ScreenWrapper>
      <SectionHeader title="Domains" subtitle="Groups of users, each with its own domain admin" />

      {canCreate && (
        <Card style={{ marginBottom: theme.spacing.lg }}>
          <Text style={styles.formLabel}>New domain</Text>
          <TextField label="Name" value={name} onChangeText={setName} placeholder="e.g. Delhi Chapter" />
          <TextField label="Description (optional)" value={description} onChangeText={setDescription} placeholder="What this group is for" />
          <Button title={creating ? 'Creating…' : 'Create Domain'} onPress={handleCreate} loading={creating} disabled={!name.trim()} />
        </Card>
      )}

      {loadError && (
        <Card error style={{ marginBottom: theme.spacing.md }}>
          <Text style={styles.errorText}>Couldn't load domains: {loadError}</Text>
        </Card>
      )}

      {loading ? (
        <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: theme.spacing.lg }} />
      ) : domains.length === 0 ? (
        <Card>
          <Text style={styles.emptyText}>No domains yet.</Text>
        </Card>
      ) : (
        domains.map((d) => (
          <Card
            key={d.id}
            pressable
            onPress={() => navigation.navigate('DomainDetail', { domainId: d.id, domainName: d.name })}
          >
            <Text style={styles.domainName}>{d.name}</Text>
            {d.description ? <Text style={styles.domainDesc}>{d.description}</Text> : null}
          </Card>
        ))
      )}
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  formLabel: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.sm,
    fontWeight: '700',
    marginBottom: theme.spacing.sm,
  },
  errorText: {
    color: theme.colors.error,
    fontSize: theme.fonts.sizes.sm,
  },
  emptyText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.md,
    textAlign: 'center',
  },
  domainName: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '700',
  },
  domainDesc: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
    marginTop: 4,
  },
});
