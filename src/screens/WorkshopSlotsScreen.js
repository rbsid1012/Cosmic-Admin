import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { SectionHeader } from '../components/Badge';
import { TextField } from '../components/TextField';
import { Button } from '../components/Button';
import { theme } from '../theme/colors';
import { getWorkshopSlots, updateWorkshopSlotPoints } from '../services/adminData';

const EVENT_LABELS = {
  'ai-workshop': 'AI Workshop',
  'business-workshop': 'Business Workshop',
};

const EVENT_ORDER = ['ai-workshop', 'business-workshop'];

const SlotCard = ({ slot, pointsDraft, onChangePoints, onSave, saving, navigation }) => {
  const dirty = String(pointsDraft) !== String(slot.points);

  return (
    <Card style={styles.slotCard}>
      <View style={styles.slotHeaderRow}>
        <Text style={styles.slotTitle}>
          Slot {slot.slotNumber}{slot.label ? ` · ${slot.label}` : ''}
        </Text>
      </View>

      <View style={styles.pointsRow}>
        <TextField
          label="Points"
          value={String(pointsDraft)}
          onChangeText={onChangePoints}
          keyboardType="number-pad"
          style={styles.pointsField}
        />
        <Button
          title={saving ? 'Saving…' : 'Save'}
          onPress={onSave}
          variant={dirty ? 'primary' : 'secondary'}
          size="sm"
          disabled={!dirty || saving}
          style={styles.saveButton}
        />
      </View>

      <View style={styles.readerRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.readerLabel}>Reader</Text>
          <Text style={styles.readerValue} numberOfLines={1}>
            {slot.assignment?.readerLabel || slot.assignment?.readerMac || 'Unassigned'}
          </Text>
        </View>
        <Button
          title={slot.assignment ? 'Change' : 'Assign'}
          onPress={() => navigation.navigate('ReaderAssignment', {
            workshopSlotId: slot.id,
            eventSlug: slot.eventSlug,
            slotNumber: slot.slotNumber,
          })}
          variant="secondary"
          size="sm"
        />
      </View>
    </Card>
  );
};

export default function WorkshopSlotsScreen({ navigation }) {
  const [slots, setSlots] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState(null);
  const [draftPoints, setDraftPoints] = React.useState({});
  const [savingId, setSavingId] = React.useState(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    const { data, error } = await getWorkshopSlots();
    setSlots(data || []);
    setDraftPoints(Object.fromEntries((data || []).map((s) => [s.id, String(s.points)])));
    setLoadError(error?.message || null);
    setLoading(false);
  }, []);

  useFocusEffect(React.useCallback(() => { load(); }, [load]));

  const handleSave = async (slotId) => {
    const raw = draftPoints[slotId];
    const points = parseInt(raw, 10);
    if (Number.isNaN(points)) return;

    setSavingId(slotId);
    const { error } = await updateWorkshopSlotPoints(slotId, points);
    if (!error) {
      setSlots((prev) => prev.map((s) => (s.id === slotId ? { ...s, points } : s)));
    } else {
      setLoadError(error.message);
    }
    setSavingId(null);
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
      <SectionHeader title="Workshop Slots & Points" subtitle="Points and reader assignment per slot" />

      {loadError && (
        <Card error style={{ marginBottom: theme.spacing.md }}>
          <Text style={styles.errorText}>Couldn't load live data: {loadError}</Text>
        </Card>
      )}

      {EVENT_ORDER.map((slug) => {
        const eventSlots = slots
          .filter((s) => s.eventSlug === slug)
          .sort((a, b) => a.slotNumber - b.slotNumber);

        if (eventSlots.length === 0) return null;

        return (
          <View key={slug} style={styles.eventSection}>
            <SectionHeader title={EVENT_LABELS[slug] || slug} subtitle={`${eventSlots.length} slots`} />
            {eventSlots.map((slot) => (
              <SlotCard
                key={slot.id}
                slot={slot}
                pointsDraft={draftPoints[slot.id] ?? String(slot.points)}
                onChangePoints={(v) => setDraftPoints((prev) => ({ ...prev, [slot.id]: v.replace(/[^0-9]/g, '') }))}
                onSave={() => handleSave(slot.id)}
                saving={savingId === slot.id}
                navigation={navigation}
              />
            ))}
          </View>
        );
      })}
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
  eventSection: {
    marginBottom: theme.spacing.lg,
  },
  slotCard: {},
  slotHeaderRow: {
    marginBottom: theme.spacing.md,
  },
  slotTitle: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '700',
  },
  pointsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.sm,
  },
  pointsField: {
    flex: 1,
    marginBottom: theme.spacing.md,
  },
  saveButton: {
    marginTop: theme.fonts.sizes.md + theme.spacing.sm + 2, // align with input, below label
  },
  readerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  readerLabel: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.xs,
    marginBottom: 2,
  },
  readerValue: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.sm,
    fontWeight: '600',
  },
});
