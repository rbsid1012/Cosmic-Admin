import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Modal, TouchableOpacity, ScrollView } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { TextField } from '../components/TextField';
import { SectionHeader, InfoRow } from '../components/Badge';
import { theme } from '../theme/colors';
import { useAuth } from '../context/AuthContext';
import { ConfirmationDialog } from '../components/Dialog';
import {
  getAccessReaderDetail, getPlaces, assignReaderToPlace, unassignReaderFromPlace, updateReaderLabel,
  getReaderTimeSlots, createReaderTimeSlot, removeReaderTimeSlot, getSlotAttendance,
} from '../services/adminData';

const formatSlotTime = (iso) => new Date(iso).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

// Reads any error into a plain string regardless of shape (PostgREST error
// object, JS Error, or a thrown non-Error) — Alert.alert is a no-op on
// React Native Web (this app's own dev target), so errors are shown as an
// inline banner instead; nothing here can be allowed to silently swallow
// a message the way a native-only Alert would.
const errorMessage = (err) => {
  if (!err) return 'Something went wrong.';
  if (typeof err === 'string') return err;
  return err.message || 'Something went wrong.';
};

// The reader-side mirror of PlaceDetailScreen's assign/unassign — either
// screen can move a reader between places (supabase_migration_places.sql).
// Naming (label) is editable here too; mac_address/hardware_uid stay
// read-only since readers are provisioned directly, not through this app
// (see supabase_migration_access_readers.sql).
export default function AccessReaderDetailScreen({ route }) {
  const { readerId, readerLabel } = route.params;
  const navigation = useNavigation();
  const { state } = useAuth();
  const canEdit = state.user?.role === 'super_admin';

  const [reader, setReader] = React.useState(null);
  const [place, setPlace] = React.useState(null);
  const [recentTaps, setRecentTaps] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState(null);
  const [actionError, setActionError] = React.useState(null);

  const [label, setLabel] = React.useState('');
  const [savingLabel, setSavingLabel] = React.useState(false);

  const [showPlacePicker, setShowPlacePicker] = React.useState(false);
  const [places, setPlaces] = React.useState([]);
  const [assigning, setAssigning] = React.useState(false);
  const [unassigning, setUnassigning] = React.useState(false);

  const [slots, setSlots] = React.useState([]);
  const [showSlotForm, setShowSlotForm] = React.useState(false);
  const [slotLabel, setSlotLabel] = React.useState('');
  const [slotStart, setSlotStart] = React.useState('');
  const [slotEnd, setSlotEnd] = React.useState('');
  const [creatingSlot, setCreatingSlot] = React.useState(false);
  const [removingSlot, setRemovingSlot] = React.useState(null);
  const [removeSlotConfirm, setRemoveSlotConfirm] = React.useState(null);
  const [viewingAttendanceFor, setViewingAttendanceFor] = React.useState(null);
  const [attendanceRows, setAttendanceRows] = React.useState([]);
  const [loadingAttendance, setLoadingAttendance] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [{ data, place: p, recentTaps: taps, error }, slotsRes] = await Promise.all([
        getAccessReaderDetail(readerId),
        getReaderTimeSlots(readerId),
      ]);
      if (error) throw error;
      setReader(data);
      setLabel(data?.label || '');
      setPlace(p);
      setRecentTaps(taps);
      setSlots(slotsRes.data);
    } catch (err) {
      setLoadError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [readerId]);

  useFocusEffect(React.useCallback(() => { load(); }, [load]));

  const handleCreateSlot = async () => {
    if (!slotStart.trim() || !slotEnd.trim()) return;
    setActionError(null);
    setCreatingSlot(true);
    try {
      const startDate = new Date(slotStart.trim());
      const endDate = new Date(slotEnd.trim());
      if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
        throw new Error('Enter both times as YYYY-MM-DDTHH:mm, e.g. 2026-08-22T17:00');
      }
      const { error } = await createReaderTimeSlot(readerId, {
        startAt: startDate.toISOString(),
        endAt: endDate.toISOString(),
        label: slotLabel.trim(),
      });
      if (error) throw error;
      setSlotLabel(''); setSlotStart(''); setSlotEnd(''); setShowSlotForm(false);
      await load();
    } catch (err) {
      setActionError(errorMessage(err));
    } finally {
      setCreatingSlot(false);
    }
  };

  const handleRemoveSlot = async () => {
    if (!removeSlotConfirm) return;
    setActionError(null);
    setRemovingSlot(removeSlotConfirm.id);
    try {
      const { error } = await removeReaderTimeSlot(removeSlotConfirm.id);
      if (error) throw error;
      setRemoveSlotConfirm(null);
      await load();
    } catch (err) {
      setActionError(errorMessage(err));
    } finally {
      setRemovingSlot(null);
    }
  };

  const openAttendance = async (slot) => {
    setViewingAttendanceFor(slot);
    setLoadingAttendance(true);
    const { data } = await getSlotAttendance(slot.id);
    setAttendanceRows(data);
    setLoadingAttendance(false);
  };

  const handleSaveLabel = async () => {
    setActionError(null);
    setSavingLabel(true);
    try {
      const { error } = await updateReaderLabel(readerId, label.trim());
      if (error) throw error;
      navigation.setParams({ readerLabel: label.trim() || reader.mac_address });
      load();
    } catch (err) {
      setActionError(errorMessage(err));
    } finally {
      setSavingLabel(false);
    }
  };

  const openPlacePicker = async () => {
    setActionError(null);
    try {
      const { data, error } = await getPlaces();
      if (error) throw error;
      setPlaces((data || []).filter((pl) => pl.id !== place?.id));
      setShowPlacePicker(true);
    } catch (err) {
      setActionError(errorMessage(err));
    }
  };

  const handleAssign = async (placeId) => {
    setActionError(null);
    setAssigning(true);
    try {
      const { error } = await assignReaderToPlace(readerId, placeId);
      if (error) throw error;
      setShowPlacePicker(false);
      await load();
    } catch (err) {
      setActionError(errorMessage(err));
    } finally {
      setAssigning(false);
    }
  };

  const handleUnassign = async () => {
    setActionError(null);
    setUnassigning(true);
    try {
      const { error } = await unassignReaderFromPlace(readerId);
      if (error) throw error;
      await load();
    } catch (err) {
      setActionError(errorMessage(err));
    } finally {
      setUnassigning(false);
    }
  };

  if (loading) {
    return (
      <ScreenWrapper>
        <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: theme.spacing.lg }} />
      </ScreenWrapper>
    );
  }

  if (loadError) {
    return (
      <ScreenWrapper>
        <Card error><Text style={styles.errorText}>Couldn't load this reader: {loadError}</Text></Card>
      </ScreenWrapper>
    );
  }

  if (!reader) {
    return (
      <ScreenWrapper>
        <Card><Text style={styles.emptyText}>Reader not found.</Text></Card>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      <SectionHeader title={label || readerLabel || reader.mac_address} subtitle={reader.mac_address} />

      {actionError && (
        <Card error style={{ marginBottom: theme.spacing.md }}>
          <Text style={styles.errorText}>{actionError}</Text>
        </Card>
      )}

      <Card style={{ marginBottom: theme.spacing.lg }}>
        <Text style={styles.formLabel}>Reader</Text>
        <TextField label="Name" value={label} onChangeText={setLabel} editable={canEdit} placeholder="e.g. Main Gate — Reader 1" />
        {canEdit && (
          <Button
            title={savingLabel ? 'Saving…' : 'Save Name'}
            onPress={handleSaveLabel}
            loading={savingLabel}
            disabled={label.trim() === (reader.label || '')}
            style={{ marginBottom: theme.spacing.lg }}
          />
        )}
        <InfoRow label="MAC address" value={reader.mac_address} />
        <InfoRow label="Hardware UID" value={reader.hardware_uid || '—'} />
        <InfoRow label="Last seen" value={reader.last_seen_at ? new Date(reader.last_seen_at).toLocaleString() : 'Never'} />
        {!canEdit && <Text style={styles.readOnlyNote}>Only super admins can rename a reader.</Text>}
      </Card>

      <Card style={{ marginBottom: theme.spacing.lg }}>
        <Text style={styles.formLabel}>Place</Text>
        {place ? (
          <>
            <Text style={styles.itemTitle}>{place.name}</Text>
            {canEdit && (
              <View style={{ flexDirection: 'row', gap: theme.spacing.md, marginTop: theme.spacing.md }}>
                <Button title="Switch place" variant="secondary" onPress={openPlacePicker} style={{ flex: 1 }} />
                <Button title={unassigning ? '…' : 'Unassign'} variant="danger" onPress={handleUnassign} loading={unassigning} style={{ flex: 1 }} />
              </View>
            )}
          </>
        ) : (
          <>
            <Text style={styles.emptyText}>This reader isn't assigned to a place.</Text>
            {canEdit && <Button title="Assign to a place" onPress={openPlacePicker} style={{ marginTop: theme.spacing.md }} />}
          </>
        )}
        {!canEdit && <Text style={styles.readOnlyNote}>Only super admins can change a reader's place.</Text>}
      </Card>

      <SectionHeader title="Attendance Time Slots" subtitle="A tap on this reader inside a window below is auto-credited" />
      {slots.length === 0 ? (
        <Card><Text style={styles.emptyText}>No time slots configured.</Text></Card>
      ) : (
        slots.map((s) => (
          <Card key={s.id} pressable onPress={() => openAttendance(s)} style={styles.readerRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemTitle}>{s.label || 'Untitled slot'}</Text>
              <Text style={styles.itemMetaLight}>{formatSlotTime(s.start_at)} – {formatSlotTime(s.end_at)}</Text>
            </View>
            <View style={{ alignItems: 'flex-end', gap: theme.spacing.sm }}>
              <Text style={styles.itemMeta}>{s.attendanceCount} credited</Text>
              {canEdit && (
                <Button
                  title={removingSlot === s.id ? '…' : 'Remove'}
                  variant="secondary"
                  size="sm"
                  loading={removingSlot === s.id}
                  onPress={() => setRemoveSlotConfirm(s)}
                />
              )}
            </View>
          </Card>
        ))
      )}
      {canEdit && (
        <Card style={{ marginBottom: theme.spacing.lg }}>
          {showSlotForm ? (
            <>
              <Text style={styles.formLabel}>New time slot</Text>
              <TextField label="Label (optional)" value={slotLabel} onChangeText={setSlotLabel} placeholder="e.g. Slot 1" />
              <TextField label="Start" value={slotStart} onChangeText={setSlotStart} placeholder="2026-08-22T17:00" />
              <TextField label="End" value={slotEnd} onChangeText={setSlotEnd} placeholder="2026-08-22T17:30" />
              <View style={{ flexDirection: 'row', gap: theme.spacing.md }}>
                <Button title="Cancel" variant="secondary" onPress={() => setShowSlotForm(false)} style={{ flex: 1 }} />
                <Button
                  title={creatingSlot ? 'Adding…' : 'Add Slot'}
                  onPress={handleCreateSlot}
                  loading={creatingSlot}
                  disabled={!slotStart.trim() || !slotEnd.trim()}
                  style={{ flex: 1 }}
                />
              </View>
            </>
          ) : (
            <Button title="+ Add a time slot" variant="secondary" onPress={() => setShowSlotForm(true)} />
          )}
        </Card>
      )}

      <SectionHeader title="Recent Taps" subtitle={`Last ${recentTaps.length}`} />
      {recentTaps.length === 0 ? (
        <Card><Text style={styles.emptyText}>No taps recorded yet.</Text></Card>
      ) : (
        recentTaps.map((t) => (
          <Card key={t.id}>
            <Text style={styles.tapMeta}>{t.userName || 'Unknown user'}</Text>
            <Text style={styles.itemMetaLight}>{new Date(t.tapped_at).toLocaleString()}</Text>
          </Card>
        ))
      )}

      <Modal visible={showPlacePicker} transparent animationType="fade" onRequestClose={() => setShowPlacePicker(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.formLabel}>Choose a place</Text>
            {places.length === 0 ? (
              <Text style={styles.emptyText}>No other places available.</Text>
            ) : (
              <ScrollView style={{ maxHeight: 360 }} showsVerticalScrollIndicator={false}>
                {places.map((p) => (
                  <TouchableOpacity key={p.id} style={styles.pickerRow} onPress={() => handleAssign(p.id)} disabled={assigning}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemTitle}>{p.name}</Text>
                      <Text style={styles.itemMetaLight}>{p.organizationName}</Text>
                    </View>
                    {assigning && <ActivityIndicator size="small" color={theme.colors.primary} />}
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
            <Button title="Cancel" variant="secondary" onPress={() => setShowPlacePicker(false)} disabled={assigning} style={{ marginTop: theme.spacing.md }} />
          </View>
        </View>
      </Modal>

      <ConfirmationDialog
        visible={!!removeSlotConfirm}
        title="Remove this time slot?"
        message="Attendance already credited for it stays on record; only the slot definition is removed."
        onConfirm={handleRemoveSlot}
        onCancel={() => setRemoveSlotConfirm(null)}
        confirmText="Remove"
        variant="danger"
        loading={!!removingSlot}
      />

      <Modal visible={!!viewingAttendanceFor} transparent animationType="fade" onRequestClose={() => setViewingAttendanceFor(null)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.formLabel}>{viewingAttendanceFor?.label || 'Slot'} attendance</Text>
            {loadingAttendance ? (
              <ActivityIndicator size="small" color={theme.colors.primary} />
            ) : attendanceRows.length === 0 ? (
              <Text style={styles.emptyText}>No one credited yet.</Text>
            ) : (
              <ScrollView style={{ maxHeight: 360 }} showsVerticalScrollIndicator={false}>
                {attendanceRows.map((a) => (
                  <View key={a.id} style={styles.pickerRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemTitle}>{a.userName || 'Unknown user'}</Text>
                      <Text style={styles.itemMetaLight}>{new Date(a.credited_at).toLocaleString()}</Text>
                    </View>
                  </View>
                ))}
              </ScrollView>
            )}
            <Button title="Close" variant="secondary" onPress={() => setViewingAttendanceFor(null)} style={{ marginTop: theme.spacing.md }} />
          </View>
        </View>
      </Modal>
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
  readOnlyNote: {
    color: theme.colors.textTertiary,
    fontSize: theme.fonts.sizes.xs,
    marginTop: theme.spacing.md,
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
  itemTitle: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '700',
  },
  itemMetaLight: {
    color: theme.colors.textTertiary,
    fontSize: theme.fonts.sizes.xs,
    marginTop: 2,
  },
  tapMeta: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.sm,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: theme.colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.lg,
  },
  modalBox: {
    backgroundColor: theme.colors.surfacePrimary,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.xl,
    width: '100%',
    maxWidth: 420,
    maxHeight: '80%',
    ...theme.shadows.lg,
  },
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
});
