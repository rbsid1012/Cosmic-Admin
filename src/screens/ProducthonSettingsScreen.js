import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { format, parseISO } from 'date-fns';
import { useFocusEffect } from '@react-navigation/native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { SectionHeader } from '../components/Badge';
import SegmentedToggle from '../components/SegmentedToggle';
import { theme } from '../theme/colors';
import { getProducthonConfig, updateChatEnabled, updateProducthonFeaturesEnabled } from '../services/adminData';

const formatTimestamp = (value) => {
  if (!value) return '—';
  try {
    return format(parseISO(value), 'MMM d, yyyy · h:mm a');
  } catch (e) {
    return value;
  }
};

export default function ProducthonSettingsScreen() {
  const [config, setConfig] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [loadError, setLoadError] = React.useState(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    const { data, error } = await getProducthonConfig();
    setConfig(data);
    setLoadError(error?.message || null);
    setLoading(false);
  }, []);

  useFocusEffect(React.useCallback(() => { load(); }, [load]));

  const handleToggle = async (value) => {
    const enabled = value === 'enabled';
    setSaving(true);
    setConfig((prev) => (prev ? { ...prev, chat_enabled: enabled } : prev));
    const { error } = await updateChatEnabled(enabled);
    if (error) {
      setLoadError(error.message);
      // Revert on failure
      setConfig((prev) => (prev ? { ...prev, chat_enabled: !enabled } : prev));
    }
    setSaving(false);
  };

  const handleFeaturesToggle = async (value) => {
    const enabled = value === 'open';
    setSaving(true);
    setConfig((prev) => (prev ? { ...prev, features_enabled: enabled } : prev));
    const { error } = await updateProducthonFeaturesEnabled(enabled);
    if (error) {
      setLoadError(error.message);
      setConfig((prev) => (prev ? { ...prev, features_enabled: !enabled } : prev));
    }
    setSaving(false);
  };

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
      <SectionHeader title="Producthon Settings" subtitle="World chat and event timing" />

      {loadError && (
        <Card error style={{ marginBottom: theme.spacing.md }}>
          <Text style={styles.errorText}>Couldn't load live data: {loadError}</Text>
        </Card>
      )}

      {!config ? (
        <Card>
          <Text style={styles.emptyText}>No producthon_config row found.</Text>
        </Card>
      ) : (
        <>
          <Card style={styles.card}>
            <Text style={styles.rowLabel}>Producthon Features</Text>
            <Text style={styles.rowHint}>
              Master switch — closes the whole Producthon section (Home & Events entry points, skill points, referrals, shop) for every user, independent of the schedule below.
            </Text>
            <SegmentedToggle
              options={[{ label: 'Open', value: 'open' }, { label: 'Closed', value: 'closed' }]}
              value={config.features_enabled === false ? 'closed' : 'open'}
              onChange={handleFeaturesToggle}
              style={{ marginTop: theme.spacing.md, alignSelf: 'flex-start' }}
            />
          </Card>

          <Card style={styles.card}>
            <Text style={styles.rowLabel}>World Chat</Text>
            <Text style={styles.rowHint}>
              Turns the producthon world chat on or off for every participant.
            </Text>
            <SegmentedToggle
              options={[{ label: 'Enabled', value: 'enabled' }, { label: 'Disabled', value: 'disabled' }]}
              value={config.chat_enabled ? 'enabled' : 'disabled'}
              onChange={handleToggle}
              style={{ marginTop: theme.spacing.md, alignSelf: 'flex-start' }}
            />
            {saving && <ActivityIndicator size="small" color={theme.colors.primary} style={{ marginTop: theme.spacing.md }} />}
          </Card>

          <Card style={styles.card}>
            <Text style={styles.rowLabel}>Schedule</Text>
            <Text style={styles.rowHint}>
              Fixed by the producthon config migration — not editable from this screen.
            </Text>

            <View style={styles.scheduleRow}>
              <Text style={styles.scheduleLabel}>Producthon start</Text>
              <Text style={styles.scheduleValue}>{formatTimestamp(config.producthon_start_at)}</Text>
            </View>
            <View style={styles.scheduleRow}>
              <Text style={styles.scheduleLabel}>Workshop end</Text>
              <Text style={styles.scheduleValue}>{formatTimestamp(config.workshop_end_at)}</Text>
            </View>
            <View style={[styles.scheduleRow, { borderBottomWidth: 0 }]}>
              <Text style={styles.scheduleLabel}>Referral points</Text>
              <Text style={styles.scheduleValue}>{config.referral_points ?? '—'}</Text>
            </View>
          </Card>
        </>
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
  emptyText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
    textAlign: 'center',
  },
  card: {
    marginBottom: theme.spacing.md,
  },
  rowLabel: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '700',
    marginBottom: theme.spacing.xs,
  },
  rowHint: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.xs,
  },
  scheduleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    marginTop: theme.spacing.sm,
  },
  scheduleLabel: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
  },
  scheduleValue: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.sm,
    fontWeight: '600',
  },
});
