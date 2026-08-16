import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { SectionHeader } from '../components/Badge';
import { TextField } from '../components/TextField';
import { Button } from '../components/Button';
import { theme } from '../theme/colors';
import { useAuth } from '../context/AuthContext';
import { sendGlobalNotification } from '../services/adminData';

const CATEGORIES = [
  { label: 'General', value: 'general' },
  { label: 'Event', value: 'event' },
  { label: 'Workshop', value: 'workshop' },
  { label: 'Producthon', value: 'producthon' },
  { label: 'System', value: 'system' },
];

const TITLE_MAX = 120;
const BODY_MAX = 500;

const emptyForm = { title: '', body: '', category: 'general' };

export default function SendNotificationScreen() {
  const { state } = useAuth();
  const adminUserId = state.user?.authUserId;

  const [form, setForm] = React.useState(emptyForm);
  const [formError, setFormError] = React.useState('');
  const [sending, setSending] = React.useState(false);
  const [sent, setSent] = React.useState(false);

  const handleSend = async () => {
    setSent(false);
    const title = form.title.trim();
    const body = form.body.trim();

    if (!title) {
      setFormError('Title is required');
      return;
    }
    if (title.length > TITLE_MAX) {
      setFormError(`Title must be ${TITLE_MAX} characters or fewer`);
      return;
    }
    if (!body) {
      setFormError('Body is required');
      return;
    }
    if (body.length > BODY_MAX) {
      setFormError(`Body must be ${BODY_MAX} characters or fewer`);
      return;
    }

    setSending(true);
    setFormError('');
    const { error } = await sendGlobalNotification(title, body, form.category, adminUserId);
    setSending(false);

    if (error) {
      setFormError(error.message);
      return;
    }
    setForm(emptyForm);
    setSent(true);
  };

  return (
    <ScreenWrapper>
      <SectionHeader title="Send Notification" subtitle="Broadcasts to every signed-in user's Home screen" />

      {sent && (
        <Card style={{ marginBottom: theme.spacing.md }}>
          <Text style={styles.successText}>Notification sent.</Text>
        </Card>
      )}

      <Card style={styles.formCard}>
        <TextField
          label="Title"
          placeholder="e.g. Workshop starting soon"
          value={form.title}
          onChangeText={(v) => { setForm((prev) => ({ ...prev, title: v })); setSent(false); }}
        />
        <TextField
          label="Body"
          placeholder="What should everyone know?"
          value={form.body}
          onChangeText={(v) => { setForm((prev) => ({ ...prev, body: v })); setSent(false); }}
          multiline
          numberOfLines={4}
        />

        <Text style={styles.label}>Category</Text>
        <View style={styles.chipRow}>
          {CATEGORIES.map((c) => {
            const active = form.category === c.value;
            return (
              <TouchableOpacity
                key={c.value}
                onPress={() => setForm((prev) => ({ ...prev, category: c.value }))}
                style={[styles.chip, active && styles.chipActive]}
                activeOpacity={0.75}
              >
                <Text style={[styles.chipLabel, active && styles.chipLabelActive]}>{c.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {formError ? <Text style={styles.errorText}>{formError}</Text> : null}

        <Button
          title={sending ? 'Sending…' : 'Send Notification'}
          onPress={handleSend}
          variant="primary"
          disabled={sending}
        />
      </Card>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  formCard: {},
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
  errorText: {
    color: theme.colors.error,
    fontSize: theme.fonts.sizes.sm,
    marginBottom: theme.spacing.md,
    fontWeight: '500',
  },
  successText: {
    color: theme.colors.success,
    fontSize: theme.fonts.sizes.sm,
    fontWeight: '600',
    textAlign: 'center',
  },
});
