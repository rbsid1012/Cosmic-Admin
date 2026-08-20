import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { TextField } from '../components/TextField';
import { SectionHeader, Badge } from '../components/Badge';
import { theme } from '../theme/colors';
import { getOrgReaders } from '../services/adminData';

// Status is computed client-side from last_seen_at's age — no cron job,
// no firmware heartbeat needed (see supabase_migration_readers_admin.sql).
// Uses the generic Badge (arbitrary text/color) rather than StatusBadge,
// whose fixed vocabulary has no "idle" state and would mislabel one.
function readerStatus(lastSeenAt) {
  if (!lastSeenAt) return { text: 'Offline', color: theme.colors.inactive };
  const ageMs = Date.now() - new Date(lastSeenAt).getTime();
  if (ageMs < 15 * 60 * 1000) return { text: 'Active', color: theme.colors.success };
  if (ageMs < 60 * 60 * 1000) return { text: 'Idle', color: theme.colors.warning };
  return { text: 'Offline', color: theme.colors.inactive };
}

export default function ReadersScreen() {
  const navigation = useNavigation();
  const [readers, setReaders] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState(null);
  const [query, setQuery] = React.useState('');

  const load = React.useCallback(async () => {
    setLoading(true);
    const { data, error } = await getOrgReaders();
    setReaders(data);
    setLoadError(error?.message || null);
    setLoading(false);
  }, []);

  useFocusEffect(React.useCallback(() => { load(); }, [load]));

  const filtered = readers.filter((r) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (r.label || '').toLowerCase().includes(q) || (r.location || '').toLowerCase().includes(q) || (r.mac_address || '').toLowerCase().includes(q);
  });

  return (
    <ScreenWrapper>
      <SectionHeader title="Readers" subtitle={`${readers.length} device${readers.length !== 1 ? 's' : ''}`} />

      <TextField value={query} onChangeText={setQuery} placeholder="Search by label, location, or MAC…" />

      {loadError && (
        <Card error style={{ marginBottom: theme.spacing.md }}>
          <Text style={styles.errorText}>Couldn't load readers: {loadError}</Text>
        </Card>
      )}

      {loading ? (
        <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: theme.spacing.lg }} />
      ) : filtered.length === 0 ? (
        <Card>
          <Text style={styles.emptyText}>No readers found.</Text>
        </Card>
      ) : (
        filtered.map((r) => {
          const status = readerStatus(r.last_seen_at);
          return (
            <Card
              key={r.id}
              pressable
              onPress={() => navigation.navigate('ReaderDetail', { readerId: r.id, readerLabel: r.label || r.mac_address })}
              style={styles.readerRow}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.readerLabel}>{r.label || 'Unnamed reader'}</Text>
                <Text style={styles.readerMeta}>{r.location || 'No location set'}</Text>
                <Text style={styles.readerMac}>{r.mac_address}</Text>
              </View>
              <Badge text={status.text} color={status.color} />
            </Card>
          );
        })
      )}
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  errorText: {
    color: theme.colors.error,
    fontSize: theme.fonts.sizes.sm,
  },
  emptyText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.md,
    textAlign: 'center',
  },
  readerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  readerLabel: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '700',
  },
  readerMeta: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
    marginTop: 2,
  },
  readerMac: {
    color: theme.colors.textTertiary,
    fontSize: theme.fonts.sizes.xs,
    marginTop: 2,
  },
});
