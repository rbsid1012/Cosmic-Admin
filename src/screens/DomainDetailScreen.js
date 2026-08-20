import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { TextField } from '../components/TextField';
import { SectionHeader } from '../components/Badge';
import AvatarInitials from '../components/AvatarInitials';
import { theme } from '../theme/colors';
import { useAuth } from '../context/AuthContext';
import {
  getDomainMembers, addDomainMember, removeDomainMember,
  searchProfileByEmail, appointAdmin,
} from '../services/adminData';

export default function DomainDetailScreen({ route }) {
  const { domainId, domainName } = route.params;
  const { state } = useAuth();
  const canManage = state.user?.role === 'super_admin' || state.user?.role === 'sub_admin';

  const [members, setMembers] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [email, setEmail] = React.useState('');
  const [busy, setBusy] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    const { data } = await getDomainMembers(domainId);
    setMembers(data);
    setLoading(false);
  }, [domainId]);

  useFocusEffect(React.useCallback(() => { load(); }, [load]));

  const handleAddMember = async () => {
    if (!email.trim()) return;
    setBusy(true);
    const { data: profile, error: searchError } = await searchProfileByEmail(email);
    if (searchError || !profile) {
      setBusy(false);
      Alert.alert('Not found', 'No account found with that email.');
      return;
    }
    const { error } = await addDomainMember(domainId, profile.user_id);
    setBusy(false);
    if (error) { Alert.alert('Could not add member', error.message); return; }
    setEmail('');
    load();
  };

  const handleRemoveMember = (userId, name) => {
    Alert.alert('Remove member', `Remove ${name} from this domain?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          const { error } = await removeDomainMember(domainId, userId);
          if (error) { Alert.alert('Could not remove', error.message); return; }
          load();
        },
      },
    ]);
  };

  const handleAppointDomainAdmin = (userId, name) => {
    Alert.alert('Appoint domain admin', `Make ${name} the domain admin for ${domainName}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Appoint',
        onPress: async () => {
          const { error } = await appointAdmin(userId, 'domain_admin', domainId);
          if (error) { Alert.alert('Could not appoint', error.message); return; }
          Alert.alert('Done', `${name} is now the domain admin.`);
        },
      },
    ]);
  };

  return (
    <ScreenWrapper>
      <SectionHeader title={domainName} subtitle={`${members.length} member${members.length !== 1 ? 's' : ''}`} />

      {canManage && (
        <Card style={{ marginBottom: theme.spacing.lg }}>
          <Text style={styles.formLabel}>Add member by email</Text>
          <TextField value={email} onChangeText={setEmail} placeholder="person@example.com" keyboardType="email-address" />
          <Button title={busy ? 'Adding…' : 'Add to Domain'} onPress={handleAddMember} loading={busy} disabled={!email.trim()} />
        </Card>
      )}

      {loading ? (
        <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: theme.spacing.lg }} />
      ) : members.length === 0 ? (
        <Card>
          <Text style={styles.emptyText}>No members yet.</Text>
        </Card>
      ) : (
        members.map((m) => (
          <Card key={m.userId} style={styles.memberRow}>
            <AvatarInitials name={m.name} imageUrl={m.avatarUrl} size="md" />
            <View style={styles.memberInfo}>
              <Text style={styles.memberName}>{m.name}</Text>
              <Text style={styles.memberEmail}>{m.email}</Text>
            </View>
            {canManage && (
              <View style={styles.memberActions}>
                <Button title="Make Admin" size="sm" variant="secondary" onPress={() => handleAppointDomainAdmin(m.userId, m.name)} style={{ marginBottom: theme.spacing.sm }} />
                <Button title="Remove" size="sm" variant="danger" onPress={() => handleRemoveMember(m.userId, m.name)} />
              </View>
            )}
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
  emptyText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.md,
    textAlign: 'center',
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  memberInfo: {
    flex: 1,
    marginLeft: theme.spacing.md,
    marginRight: theme.spacing.sm,
  },
  memberName: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '700',
  },
  memberEmail: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.xs,
    marginTop: 2,
  },
  memberActions: {
    alignItems: 'flex-end',
  },
});
