import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Modal, TouchableOpacity, ScrollView } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { TextField } from '../components/TextField';
import { SectionHeader } from '../components/Badge';
import { ConfirmationDialog } from '../components/Dialog';
import { theme } from '../theme/colors';
import { useAuth } from '../context/AuthContext';
import { getPlaceDetail, updatePlace, removePlace, getAccessReaders, assignReaderToPlace, unassignReaderFromPlace } from '../services/adminData';

// Reads any error into a plain string regardless of shape — Alert.alert is
// a no-op on React Native Web (this app's own dev target), so every error
// below is shown as an inline banner instead of relying on a native alert
// that would silently never appear.
const errorMessage = (err) => {
  if (!err) return 'Something went wrong.';
  if (typeof err === 'string') return err;
  return err.message || 'Something went wrong.';
};

export default function PlaceDetailScreen({ route }) {
  const { placeId, placeName } = route.params;
  const navigation = useNavigation();
  const { state } = useAuth();
  // Editing/removing a place, and assigning readers to it, is super_admin
  // only — enforced again server-side by every RPC this screen calls.
  const canEdit = state.user?.role === 'super_admin';

  const [place, setPlace] = React.useState(null);
  const [assignedReaders, setAssignedReaders] = React.useState([]);
  const [recentTaps, setRecentTaps] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState(null);
  const [actionError, setActionError] = React.useState(null);

  const [name, setName] = React.useState('');
  const [lat, setLat] = React.useState('');
  const [lng, setLng] = React.useState('');
  const [address, setAddress] = React.useState('');
  const [saving, setSaving] = React.useState(false);
  const [saved, setSaved] = React.useState(false);

  const [showRemoveConfirm, setShowRemoveConfirm] = React.useState(false);
  const [removing, setRemoving] = React.useState(false);

  const [showAssignPicker, setShowAssignPicker] = React.useState(false);
  const [availableReaders, setAvailableReaders] = React.useState([]);
  const [assigning, setAssigning] = React.useState(null); // reader id currently being assigned
  const [unassigning, setUnassigning] = React.useState(null); // reader id currently being unassigned
  const [moveConfirm, setMoveConfirm] = React.useState(null); // reader pending a "move it here?" confirmation

  const load = React.useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const { data, assignedReaders: readers, recentTaps: taps, error } = await getPlaceDetail(placeId);
      if (error) throw error;
      setPlace(data);
      setAssignedReaders(readers);
      setRecentTaps(taps);
      if (data) {
        setName(data.name || '');
        setLat(data.lat != null ? String(data.lat) : '');
        setLng(data.lng != null ? String(data.lng) : '');
        setAddress(data.address || '');
      }
    } catch (err) {
      setLoadError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [placeId]);

  useFocusEffect(React.useCallback(() => { load(); }, [load]));

  const handleSave = async () => {
    setActionError(null);
    setSaved(false);
    setSaving(true);
    try {
      const { error } = await updatePlace(placeId, {
        name: name.trim() || null,
        lat: lat.trim() ? Number(lat) : null,
        lng: lng.trim() ? Number(lng) : null,
        address: address.trim() || null,
      });
      if (error) throw error;
      setSaved(true);
      await load();
    } catch (err) {
      setActionError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async () => {
    setActionError(null);
    setRemoving(true);
    try {
      const { error } = await removePlace(placeId);
      if (error) throw error;
      setShowRemoveConfirm(false);
      navigation.goBack();
    } catch (err) {
      setShowRemoveConfirm(false);
      setActionError(errorMessage(err));
    } finally {
      setRemoving(false);
    }
  };

  const openAssignPicker = async () => {
    setActionError(null);
    try {
      const { data, error } = await getAccessReaders();
      if (error) throw error;
      // Readers with no place, or already assigned to a *different* place
      // (picking one here is the "shift/switch" case) — everything except
      // readers already assigned here.
      const assignedIds = new Set(assignedReaders.map((r) => r.id));
      setAvailableReaders((data || []).filter((r) => !assignedIds.has(r.id)));
      setShowAssignPicker(true);
    } catch (err) {
      setActionError(errorMessage(err));
    }
  };

  const handleAssign = (reader) => {
    if (reader.place_id) {
      setMoveConfirm(reader);
      return;
    }
    doAssign(reader.id);
  };

  const doAssign = async (readerId) => {
    setActionError(null);
    setMoveConfirm(null);
    setAssigning(readerId);
    try {
      const { error } = await assignReaderToPlace(readerId, placeId);
      if (error) throw error;
      setShowAssignPicker(false);
      await load();
    } catch (err) {
      setActionError(errorMessage(err));
    } finally {
      setAssigning(null);
    }
  };

  const handleUnassign = async (readerId) => {
    setActionError(null);
    setUnassigning(readerId);
    try {
      const { error } = await unassignReaderFromPlace(readerId);
      if (error) throw error;
      await load();
    } catch (err) {
      setActionError(errorMessage(err));
    } finally {
      setUnassigning(null);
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
        <Card error><Text style={styles.errorText}>Couldn't load this place: {loadError}</Text></Card>
      </ScreenWrapper>
    );
  }

  if (!place) {
    return (
      <ScreenWrapper>
        <Card><Text style={styles.emptyText}>Place not found.</Text></Card>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      <SectionHeader title={placeName || place.name} subtitle={place.address || 'No address set'} />

      {actionError && (
        <Card error style={{ marginBottom: theme.spacing.md }}>
          <Text style={styles.errorText}>{actionError}</Text>
        </Card>
      )}
      {saved && (
        <Card style={{ marginBottom: theme.spacing.md, borderColor: theme.colors.success }}>
          <Text style={styles.savedText}>Saved.</Text>
        </Card>
      )}

      <Card style={{ marginBottom: theme.spacing.lg }}>
        <Text style={styles.formLabel}>Details</Text>
        <TextField label="Name" value={name} onChangeText={(v) => { setName(v); setSaved(false); }} editable={canEdit} />
        <TextField label="Latitude" value={lat} onChangeText={(v) => { setLat(v); setSaved(false); }} editable={canEdit} keyboardType="numeric" />
        <TextField label="Longitude" value={lng} onChangeText={(v) => { setLng(v); setSaved(false); }} editable={canEdit} keyboardType="numeric" />
        <TextField label="Address" value={address} onChangeText={(v) => { setAddress(v); setSaved(false); }} editable={canEdit} placeholder="e.g. North entrance, Building A" />
        {canEdit ? (
          <>
            <Button title={saving ? 'Saving…' : 'Save Changes'} onPress={handleSave} loading={saving} />
            <Button
              title="Remove Place"
              variant="danger"
              onPress={() => setShowRemoveConfirm(true)}
              style={{ marginTop: theme.spacing.md }}
            />
          </>
        ) : (
          <Text style={styles.readOnlyNote}>Only super admins can edit or remove a place.</Text>
        )}
      </Card>

      <SectionHeader title="Assigned Readers" subtitle={`${assignedReaders.length} reader${assignedReaders.length !== 1 ? 's' : ''}`} />
      {assignedReaders.length === 0 ? (
        <Card><Text style={styles.emptyText}>No readers assigned to this place yet.</Text></Card>
      ) : (
        assignedReaders.map((r) => (
          <Card key={r.id} style={styles.readerRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemTitle}>{r.label || 'Unnamed reader'}</Text>
              <Text style={styles.itemMetaLight}>{r.mac_address}</Text>
            </View>
            {canEdit && (
              <Button
                title={unassigning === r.id ? '…' : 'Unassign'}
                variant="secondary"
                size="sm"
                onPress={() => handleUnassign(r.id)}
                loading={unassigning === r.id}
              />
            )}
          </Card>
        ))
      )}
      {canEdit && (
        <Button title="+ Assign a reader" variant="secondary" onPress={openAssignPicker} style={{ marginBottom: theme.spacing.lg }} />
      )}

      <SectionHeader title="Recent Activity" subtitle={`Last ${recentTaps.length} taps at this place`} />
      {recentTaps.length === 0 ? (
        <Card><Text style={styles.emptyText}>No taps recorded here yet.</Text></Card>
      ) : (
        recentTaps.map((t) => (
          <Card key={t.id}>
            <Text style={styles.tapMeta}>{t.userName || 'Unknown user'}</Text>
            <Text style={styles.itemMetaLight}>{new Date(t.tapped_at).toLocaleString()}</Text>
          </Card>
        ))
      )}

      <ConfirmationDialog
        visible={showRemoveConfirm}
        title="Remove this place?"
        message="Readers currently assigned here won't be deleted, but will need to be reassigned or unassigned separately."
        onConfirm={handleRemove}
        onCancel={() => setShowRemoveConfirm(false)}
        confirmText="Remove"
        variant="danger"
        loading={removing}
      />

      <ConfirmationDialog
        visible={!!moveConfirm}
        title="Reader already assigned"
        message={`This reader is currently assigned to ${moveConfirm?.placeName || 'another place'}. Assigning it here will move it from there.`}
        onConfirm={() => doAssign(moveConfirm.id)}
        onCancel={() => setMoveConfirm(null)}
        confirmText="Move it here"
        variant="warning"
        loading={assigning === moveConfirm?.id}
      />

      <Modal visible={showAssignPicker} transparent animationType="fade" onRequestClose={() => setShowAssignPicker(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.formLabel}>Assign a reader</Text>
            {availableReaders.length === 0 ? (
              <Text style={styles.emptyText}>No other readers available.</Text>
            ) : (
              <ScrollView style={{ maxHeight: 360 }} showsVerticalScrollIndicator={false}>
                {availableReaders.map((r) => (
                  <TouchableOpacity
                    key={r.id}
                    style={styles.pickerRow}
                    onPress={() => handleAssign(r)}
                    disabled={assigning === r.id}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemTitle}>{r.label || 'Unnamed reader'}</Text>
                      <Text style={styles.itemMetaLight}>
                        {r.place_id ? `Currently at ${r.placeName || 'another place'}` : 'Unassigned'}
                      </Text>
                    </View>
                    {assigning === r.id && <ActivityIndicator size="small" color={theme.colors.primary} />}
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
            <Button title="Cancel" variant="secondary" onPress={() => setShowAssignPicker(false)} disabled={!!assigning} style={{ marginTop: theme.spacing.md }} />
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
  },
  errorText: {
    color: theme.colors.error,
    fontSize: theme.fonts.sizes.sm,
  },
  savedText: {
    color: theme.colors.success,
    fontSize: theme.fonts.sizes.sm,
    fontWeight: '600',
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
  readerRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
