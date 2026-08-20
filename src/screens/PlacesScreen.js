import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, ScrollView, TouchableOpacity, Modal } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { TextField } from '../components/TextField';
import { Badge, SectionHeader } from '../components/Badge';
import SegmentedToggle from '../components/SegmentedToggle';
import { theme } from '../theme/colors';
import { useAuth } from '../context/AuthContext';
import { ConfirmationDialog } from '../components/Dialog';
import {
  getPlaces, createPlace, getOrganizations, getAccessReaders,
  getAllTimeSlots, createReaderTimeSlot, removeReaderTimeSlot, getSlotAttendance,
} from '../services/adminData';

// Reads any error into a plain string regardless of shape — Alert.alert is
// a no-op on React Native Web (this app's own dev target), so every error
// below is shown as an inline banner instead of relying on a native alert
// that would silently never appear.
const errorMessage = (err) => {
  if (!err) return 'Something went wrong.';
  if (typeof err === 'string') return err;
  return err.message || 'Something went wrong.';
};

// Places (physical locations an access reader guards) and the access
// readers themselves, in one tab — adding/removing places and assigning
// readers to them is super_admin only (see supabase_migration_places.sql);
// everyone with admin access can view both lists.
export default function PlacesScreen() {
  const { state } = useAuth();
  const navigation = useNavigation();
  const canManage = state.user?.role === 'super_admin';
  const [view, setView] = React.useState('places');

  return (
    <ScreenWrapper>
      <SectionHeader title="Places & Readers" subtitle="Physical locations, the access readers assigned to them, and attendance credited from taps" />
      <SegmentedToggle
        style={{ marginBottom: theme.spacing.lg, alignSelf: 'flex-start' }}
        value={view}
        onChange={setView}
        options={[
          { value: 'places', label: 'Places' },
          { value: 'readers', label: 'Readers' },
          { value: 'attendance', label: 'Attendance' },
        ]}
      />
      {view === 'places' ? (
        <PlacesList canManage={canManage} navigation={navigation} />
      ) : view === 'readers' ? (
        <ReadersList navigation={navigation} />
      ) : (
        <AttendanceList canManage={canManage} />
      )}
    </ScreenWrapper>
  );
}

function PlacesList({ canManage, navigation }) {
  const [places, setPlaces] = React.useState([]);
  const [orgs, setOrgs] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState(null);

  const [showForm, setShowForm] = React.useState(false);
  const [orgId, setOrgId] = React.useState(null);
  const [name, setName] = React.useState('');
  const [lat, setLat] = React.useState('');
  const [lng, setLng] = React.useState('');
  const [address, setAddress] = React.useState('');
  const [creating, setCreating] = React.useState(false);
  const [formError, setFormError] = React.useState(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    const [placesRes, orgsRes] = await Promise.all([getPlaces(), getOrganizations()]);
    setPlaces(placesRes.data);
    setOrgs(orgsRes.data);
    setLoadError(placesRes.error?.message || orgsRes.error?.message || null);
    setLoading(false);
  }, []);

  useFocusEffect(React.useCallback(() => { load(); }, [load]));

  const resetForm = () => {
    setName(''); setLat(''); setLng(''); setAddress(''); setOrgId(null); setShowForm(false); setFormError(null);
  };

  const handleCreate = async () => {
    if (!name.trim() || !orgId) return;
    setFormError(null);
    setCreating(true);
    try {
      const { error } = await createPlace({
        organizationId: orgId,
        name: name.trim(),
        lat: lat.trim() ? Number(lat) : null,
        lng: lng.trim() ? Number(lng) : null,
        address: address.trim() || null,
      });
      if (error) throw error;
      resetForm();
      await load();
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setCreating(false);
    }
  };

  return (
    <>
      {canManage && (
        <Card style={{ marginBottom: theme.spacing.lg }}>
          {showForm ? (
            <>
              <Text style={styles.formLabel}>New place</Text>
              {formError && <Text style={[styles.errorText, { marginBottom: theme.spacing.md }]}>{formError}</Text>}
              <Text style={styles.formSubLabel}>Organization</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: theme.spacing.md }}>
                {orgs.map((o) => (
                  <TouchableOpacity key={o.id} onPress={() => setOrgId(o.id)} style={[styles.orgChip, orgId === o.id && styles.orgChipActive]}>
                    <Text style={[styles.orgChipText, orgId === o.id && styles.orgChipTextActive]}>{o.name}</Text>
                  </TouchableOpacity>
                ))}
                {orgs.length === 0 && <Text style={styles.emptyText}>No organizations found.</Text>}
              </ScrollView>
              <TextField label="Name" value={name} onChangeText={setName} placeholder="e.g. Main Gate" />
              <TextField label="Latitude (optional)" value={lat} onChangeText={setLat} keyboardType="numeric" />
              <TextField label="Longitude (optional)" value={lng} onChangeText={setLng} keyboardType="numeric" />
              <TextField label="Address (optional)" value={address} onChangeText={setAddress} placeholder="e.g. North entrance, Building A" />
              <View style={{ flexDirection: 'row', gap: theme.spacing.md }}>
                <Button title="Cancel" variant="secondary" onPress={resetForm} style={{ flex: 1 }} />
                <Button
                  title={creating ? 'Adding…' : 'Add Place'}
                  onPress={handleCreate}
                  loading={creating}
                  disabled={!name.trim() || !orgId}
                  style={{ flex: 1 }}
                />
              </View>
            </>
          ) : (
            <Button title="+ Add a place" onPress={() => setShowForm(true)} />
          )}
        </Card>
      )}

      {loadError && (
        <Card error style={{ marginBottom: theme.spacing.md }}>
          <Text style={styles.errorText}>Couldn't load places: {loadError}</Text>
        </Card>
      )}

      {loading ? (
        <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: theme.spacing.lg }} />
      ) : places.length === 0 ? (
        <Card><Text style={styles.emptyText}>No places yet.</Text></Card>
      ) : (
        places.map((p) => (
          <Card key={p.id} pressable onPress={() => navigation.navigate('PlaceDetail', { placeId: p.id, placeName: p.name })}>
            <Text style={styles.itemTitle}>{p.name}</Text>
            <Text style={styles.itemMeta}>{p.organizationName}</Text>
            {p.address ? <Text style={styles.itemMetaLight}>{p.address}</Text> : null}
          </Card>
        ))
      )}
    </>
  );
}

function ReadersList({ navigation }) {
  const [readers, setReaders] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    const { data, error } = await getAccessReaders();
    setReaders(data);
    setLoadError(error?.message || null);
    setLoading(false);
  }, []);

  useFocusEffect(React.useCallback(() => { load(); }, [load]));

  return (
    <>
      {loadError && (
        <Card error style={{ marginBottom: theme.spacing.md }}>
          <Text style={styles.errorText}>Couldn't load readers: {loadError}</Text>
        </Card>
      )}

      {loading ? (
        <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: theme.spacing.lg }} />
      ) : readers.length === 0 ? (
        <Card><Text style={styles.emptyText}>No access readers yet.</Text></Card>
      ) : (
        readers.map((r) => (
          <Card
            key={r.id}
            pressable
            onPress={() => navigation.navigate('AccessReaderDetail', { readerId: r.id, readerLabel: r.label || r.mac_address })}
            style={styles.readerRow}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.itemTitle}>{r.label || 'Unnamed reader'}</Text>
              <Text style={styles.itemMetaLight}>{r.mac_address}</Text>
            </View>
            <Badge
              text={r.placeName || 'Unassigned'}
              color={r.placeName ? theme.colors.success : theme.colors.inactive}
            />
          </Card>
        ))
      )}
    </>
  );
}

const formatSlotTime = (iso) => new Date(iso).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

// Every configured time slot across every reader, most relevant to least —
// the dedicated attendance view (supabase_migration_reader_attendance.sql).
// Crediting itself is automatic (a DB trigger on tap_logs); this screen is
// read/manage only — define slots, see who got credited, remove one.
function AttendanceList({ canManage }) {
  const [slots, setSlots] = React.useState([]);
  const [readers, setReaders] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState(null);

  const [showForm, setShowForm] = React.useState(false);
  const [readerId, setReaderId] = React.useState(null);
  const [slotLabel, setSlotLabel] = React.useState('');
  const [slotStart, setSlotStart] = React.useState('');
  const [slotEnd, setSlotEnd] = React.useState('');
  const [creating, setCreating] = React.useState(false);
  const [formError, setFormError] = React.useState(null);

  const [removeConfirm, setRemoveConfirm] = React.useState(null);
  const [removing, setRemoving] = React.useState(false);

  const [viewing, setViewing] = React.useState(null);
  const [attendanceRows, setAttendanceRows] = React.useState([]);
  const [loadingAttendance, setLoadingAttendance] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    const [slotsRes, readersRes] = await Promise.all([getAllTimeSlots(), getAccessReaders()]);
    setSlots(slotsRes.data);
    setReaders(readersRes.data);
    setLoadError(slotsRes.error?.message || readersRes.error?.message || null);
    setLoading(false);
  }, []);

  useFocusEffect(React.useCallback(() => { load(); }, [load]));

  const resetForm = () => {
    setReaderId(null); setSlotLabel(''); setSlotStart(''); setSlotEnd(''); setShowForm(false); setFormError(null);
  };

  const handleCreate = async () => {
    if (!readerId || !slotStart.trim() || !slotEnd.trim()) return;
    setFormError(null);
    setCreating(true);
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
      resetForm();
      await load();
    } catch (err) {
      setFormError(err?.message || 'Something went wrong.');
    } finally {
      setCreating(false);
    }
  };

  const handleRemove = async () => {
    if (!removeConfirm) return;
    setRemoving(true);
    const { error } = await removeReaderTimeSlot(removeConfirm.id);
    setRemoving(false);
    setRemoveConfirm(null);
    if (!error) await load();
  };

  const openAttendance = async (slot) => {
    setViewing(slot);
    setLoadingAttendance(true);
    const { data } = await getSlotAttendance(slot.id);
    setAttendanceRows(data);
    setLoadingAttendance(false);
  };

  return (
    <>
      {canManage && (
        <Card style={{ marginBottom: theme.spacing.lg }}>
          {showForm ? (
            <>
              <Text style={styles.formLabel}>New time slot</Text>
              {formError && <Text style={[styles.errorText, { marginBottom: theme.spacing.md }]}>{formError}</Text>}
              <Text style={styles.formSubLabel}>Reader</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: theme.spacing.md }}>
                {readers.map((r) => (
                  <TouchableOpacity key={r.id} onPress={() => setReaderId(r.id)} style={[styles.orgChip, readerId === r.id && styles.orgChipActive]}>
                    <Text style={[styles.orgChipText, readerId === r.id && styles.orgChipTextActive]}>{r.label || r.mac_address}</Text>
                  </TouchableOpacity>
                ))}
                {readers.length === 0 && <Text style={styles.emptyText}>No readers found.</Text>}
              </ScrollView>
              <TextField label="Label (optional)" value={slotLabel} onChangeText={setSlotLabel} placeholder="e.g. Slot 1" />
              <TextField label="Start" value={slotStart} onChangeText={setSlotStart} placeholder="2026-08-22T17:00" />
              <TextField label="End" value={slotEnd} onChangeText={setSlotEnd} placeholder="2026-08-22T17:30" />
              <View style={{ flexDirection: 'row', gap: theme.spacing.md }}>
                <Button title="Cancel" variant="secondary" onPress={resetForm} style={{ flex: 1 }} />
                <Button
                  title={creating ? 'Adding…' : 'Add Slot'}
                  onPress={handleCreate}
                  loading={creating}
                  disabled={!readerId || !slotStart.trim() || !slotEnd.trim()}
                  style={{ flex: 1 }}
                />
              </View>
            </>
          ) : (
            <Button title="+ Add a time slot" onPress={() => setShowForm(true)} />
          )}
        </Card>
      )}

      {loadError && (
        <Card error style={{ marginBottom: theme.spacing.md }}>
          <Text style={styles.errorText}>Couldn't load attendance: {loadError}</Text>
        </Card>
      )}

      {loading ? (
        <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: theme.spacing.lg }} />
      ) : slots.length === 0 ? (
        <Card><Text style={styles.emptyText}>No time slots configured yet.</Text></Card>
      ) : (
        slots.map((s) => (
          <Card key={s.id} pressable onPress={() => openAttendance(s)} style={styles.readerRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemTitle}>{s.label || 'Untitled slot'}</Text>
              <Text style={styles.itemMeta}>{s.readerLabel}{s.placeName ? ` · ${s.placeName}` : ''}</Text>
              <Text style={styles.itemMetaLight}>{formatSlotTime(s.start_at)} – {formatSlotTime(s.end_at)}</Text>
            </View>
            <View style={{ alignItems: 'flex-end', gap: theme.spacing.sm }}>
              <Text style={styles.itemMeta}>{s.attendanceCount} credited</Text>
              {canManage && (
                <Button title="Remove" variant="secondary" size="sm" onPress={() => setRemoveConfirm(s)} />
              )}
            </View>
          </Card>
        ))
      )}

      <ConfirmationDialog
        visible={!!removeConfirm}
        title="Remove this time slot?"
        message="Attendance already credited for it stays on record; only the slot definition is removed."
        onConfirm={handleRemove}
        onCancel={() => setRemoveConfirm(null)}
        confirmText="Remove"
        variant="danger"
        loading={removing}
      />

      <Modal visible={!!viewing} transparent animationType="fade" onRequestClose={() => setViewing(null)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.formLabel}>{viewing?.label || 'Slot'} — {viewing?.readerLabel}</Text>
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
            <Button title="Close" variant="secondary" onPress={() => setViewing(null)} style={{ marginTop: theme.spacing.md }} />
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  formLabel: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.sm,
    fontWeight: '700',
    marginBottom: theme.spacing.sm,
  },
  formSubLabel: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
    fontWeight: '600',
    marginBottom: theme.spacing.sm,
  },
  orgChip: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginRight: theme.spacing.sm,
  },
  orgChipActive: {
    backgroundColor: theme.colors.textPrimary,
    borderColor: theme.colors.textPrimary,
  },
  orgChipText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
    fontWeight: '600',
  },
  orgChipTextActive: {
    color: theme.colors.background,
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
  itemMeta: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
    marginTop: 2,
  },
  itemMetaLight: {
    color: theme.colors.textTertiary,
    fontSize: theme.fonts.sizes.xs,
    marginTop: 2,
  },
  readerRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
