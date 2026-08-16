import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, Modal, FlatList } from 'react-native';
import { format, parseISO } from 'date-fns';
import { useFocusEffect } from '@react-navigation/native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { SectionHeader, Badge } from '../components/Badge';
import { TextField } from '../components/TextField';
import { Button } from '../components/Button';
import { theme } from '../theme/colors';
import { useAuth } from '../context/AuthContext';
import {
  getWorkshopRedemptionCodes,
  createWorkshopRedemptionCode,
  deactivateWorkshopRedemptionCode,
  getWorkshopCodeRedemptions,
} from '../services/adminData';

const EVENT_SLUG_OPTIONS = [
  { label: 'Global', value: '' },
  { label: 'AI Workshop', value: 'ai-workshop' },
  { label: 'Business Workshop', value: 'business-workshop' },
];

const EVENT_LABELS = {
  'ai-workshop': 'AI Workshop',
  'business-workshop': 'Business Workshop',
};

const emptyForm = { event_slug: '', points: '', max_redemptions: '' };

const RedemptionsModal = ({ visible, code, redemptions, loading, onClose }) => (
  <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
    <View style={styles.overlay}>
      <Card style={styles.dialogCard}>
        <Text style={styles.dialogTitle}>Redemptions · {code?.code}</Text>

        {loading ? (
          <ActivityIndicator size="small" color={theme.colors.primary} style={{ marginVertical: theme.spacing.lg }} />
        ) : redemptions.length === 0 ? (
          <Text style={styles.emptyText}>No one has redeemed this code yet.</Text>
        ) : (
          <FlatList
            data={redemptions}
            keyExtractor={(item) => item.id}
            style={{ maxHeight: 280 }}
            renderItem={({ item }) => (
              <View style={styles.redemptionRow}>
                <Text style={styles.redemptionName} numberOfLines={1}>{item.userName}</Text>
                <Text style={styles.redemptionMeta}>
                  +{item.points_awarded} pts{item.redeemed_at ? ` · ${format(parseISO(item.redeemed_at), 'MMM d, h:mm a')}` : ''}
                </Text>
              </View>
            )}
          />
        )}

        <Button title="Close" onPress={onClose} variant="secondary" style={{ marginTop: theme.spacing.lg }} />
      </Card>
    </View>
  </Modal>
);

export default function WorkshopCodesScreen() {
  const { state } = useAuth();
  const adminUserId = state.user?.authUserId;

  const [codes, setCodes] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState(null);
  const [formVisible, setFormVisible] = React.useState(false);
  const [form, setForm] = React.useState(emptyForm);
  const [formError, setFormError] = React.useState('');
  const [creating, setCreating] = React.useState(false);
  const [busyId, setBusyId] = React.useState(null);

  const [redemptionsTarget, setRedemptionsTarget] = React.useState(null);
  const [redemptions, setRedemptions] = React.useState([]);
  const [redemptionsLoading, setRedemptionsLoading] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    const { data, error } = await getWorkshopRedemptionCodes();
    setCodes(data || []);
    setLoadError(error?.message || null);
    setLoading(false);
  }, []);

  useFocusEffect(React.useCallback(() => { load(); }, [load]));

  const openForm = () => {
    setForm(emptyForm);
    setFormError('');
    setFormVisible(true);
  };

  const closeForm = () => {
    setFormVisible(false);
    setForm(emptyForm);
    setFormError('');
  };

  const handleCreate = async () => {
    const points = parseInt(form.points, 10);
    if (Number.isNaN(points) || points <= 0) {
      setFormError('Points must be a positive number');
      return;
    }
    const hasMax = form.max_redemptions.trim().length > 0;
    const maxRedemptions = hasMax ? parseInt(form.max_redemptions, 10) : null;
    if (hasMax && (Number.isNaN(maxRedemptions) || maxRedemptions <= 0)) {
      setFormError('Max redemptions must be a positive number, or left blank for unlimited');
      return;
    }

    setCreating(true);
    setFormError('');
    const { error } = await createWorkshopRedemptionCode(
      { event_slug: form.event_slug || null, points, max_redemptions: maxRedemptions },
      adminUserId
    );
    setCreating(false);

    if (error) {
      setFormError(error.message);
      return;
    }
    closeForm();
    load();
  };

  const handleDeactivate = async (id) => {
    setBusyId(id);
    const { error } = await deactivateWorkshopRedemptionCode(id);
    setBusyId(null);
    if (error) {
      setLoadError(error.message);
      return;
    }
    setCodes((prev) => prev.map((c) => (c.id === id ? { ...c, is_active: false } : c)));
  };

  const openRedemptions = async (code) => {
    setRedemptionsTarget(code);
    setRedemptionsLoading(true);
    const { data, error } = await getWorkshopCodeRedemptions(code.id);
    setRedemptions(data || []);
    setRedemptionsLoading(false);
    if (error) setLoadError(error.message);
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
      <SectionHeader title="Workshop Codes" subtitle={`${codes.length} codes`} />

      {loadError && (
        <Card error style={{ marginBottom: theme.spacing.md }}>
          <Text style={styles.errorText}>Couldn't load live data: {loadError}</Text>
        </Card>
      )}

      {!formVisible ? (
        <Button title="Create Code" onPress={openForm} variant="primary" style={{ marginBottom: theme.spacing.lg }} />
      ) : (
        <Card style={styles.formCard}>
          <Text style={styles.formTitle}>New Code</Text>

          <Text style={styles.label}>Event</Text>
          <View style={styles.chipRow}>
            {EVENT_SLUG_OPTIONS.map((opt) => {
              const active = form.event_slug === opt.value;
              return (
                <TouchableOpacity
                  key={opt.label}
                  onPress={() => setForm((prev) => ({ ...prev, event_slug: opt.value }))}
                  style={[styles.chip, active && styles.chipActive]}
                  activeOpacity={0.75}
                >
                  <Text style={[styles.chipLabel, active && styles.chipLabelActive]}>{opt.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TextField
            label="Points"
            placeholder="e.g. 25"
            value={form.points}
            onChangeText={(v) => setForm((prev) => ({ ...prev, points: v.replace(/[^0-9]/g, '') }))}
            keyboardType="number-pad"
          />
          <TextField
            label="Max redemptions (optional)"
            placeholder="Blank = unlimited"
            value={form.max_redemptions}
            onChangeText={(v) => setForm((prev) => ({ ...prev, max_redemptions: v.replace(/[^0-9]/g, '') }))}
            keyboardType="number-pad"
          />

          {formError ? <Text style={styles.errorText}>{formError}</Text> : null}

          <View style={styles.formButtonRow}>
            <Button title="Cancel" onPress={closeForm} variant="secondary" style={{ flex: 1 }} disabled={creating} />
            <Button title={creating ? 'Creating…' : 'Create'} onPress={handleCreate} variant="primary" style={{ flex: 1 }} disabled={creating} />
          </View>
        </Card>
      )}

      {codes.length === 0 ? (
        <Card>
          <Text style={styles.emptyText}>No workshop codes yet.</Text>
        </Card>
      ) : (
        codes.map((code) => (
          <Card key={code.id} style={styles.codeCard}>
            <View style={styles.codeHeaderRow}>
              <Text style={styles.codeText}>{code.code}</Text>
              <Badge
                text={code.is_active ? 'Active' : 'Inactive'}
                color={code.is_active ? theme.colors.success : theme.colors.textTertiary}
              />
            </View>
            <Text style={styles.codeMeta}>
              {EVENT_LABELS[code.event_slug] || 'Global'} · {code.points} pts · {code.redemption_count}/{code.max_redemptions ?? '∞'} redeemed
            </Text>
            <View style={styles.codeActions}>
              <Button
                title="Redemptions"
                onPress={() => openRedemptions(code)}
                variant="secondary"
                size="sm"
                style={{ marginRight: theme.spacing.sm }}
              />
              {code.is_active && (
                <Button
                  title="Deactivate"
                  onPress={() => handleDeactivate(code.id)}
                  variant="danger"
                  size="sm"
                  loading={busyId === code.id}
                />
              )}
            </View>
          </Card>
        ))
      )}

      <RedemptionsModal
        visible={!!redemptionsTarget}
        code={redemptionsTarget}
        redemptions={redemptions}
        loading={redemptionsLoading}
        onClose={() => setRedemptionsTarget(null)}
      />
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
    marginBottom: theme.spacing.md,
  },
  emptyText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
    textAlign: 'center',
  },
  formCard: {
    marginBottom: theme.spacing.lg,
  },
  formTitle: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '700',
    marginBottom: theme.spacing.md,
  },
  label: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '600',
    marginBottom: theme.spacing.sm,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surfacePrimary,
  },
  chipActive: {
    backgroundColor: theme.colors.textPrimary,
    borderColor: theme.colors.textPrimary,
  },
  chipLabel: {
    fontSize: theme.fonts.sizes.xs,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
  chipLabelActive: {
    color: theme.colors.background,
    fontWeight: '700',
  },
  formButtonRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.sm,
  },
  codeCard: {},
  codeHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.xs,
  },
  codeText: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.lg,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  codeMeta: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
    marginBottom: theme.spacing.md,
  },
  codeActions: {
    flexDirection: 'row',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  dialogCard: {
    width: '100%',
    maxWidth: 420,
  },
  dialogTitle: {
    fontSize: theme.fonts.sizes.xl,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.md,
  },
  redemptionRow: {
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  redemptionName: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.sm,
    fontWeight: '600',
  },
  redemptionMeta: {
    color: theme.colors.textTertiary,
    fontSize: theme.fonts.sizes.xs,
    marginTop: 2,
  },
});
