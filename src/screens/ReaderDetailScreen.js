import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { TextField } from '../components/TextField';
import { SectionHeader } from '../components/Badge';
import { theme } from '../theme/colors';
import { useAuth } from '../context/AuthContext';
import { getReaderDetail, updateReaderGeofence } from '../services/adminData';

export default function ReaderDetailScreen({ route }) {
  const { readerId, readerLabel } = route.params;
  const { state } = useAuth();
  // Editing reader allocation/geofence is super_admin only — sub_admin
  // explicitly cannot change reader allocation per the spec.
  const canEdit = state.user?.role === 'super_admin';

  const [reader, setReader] = React.useState(null);
  const [taps, setTaps] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  const [label, setLabel] = React.useState('');
  const [location, setLocation] = React.useState('');
  const [lat, setLat] = React.useState('');
  const [lng, setLng] = React.useState('');
  const [radiusM, setRadiusM] = React.useState('');
  const [saving, setSaving] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    const { data, recentTaps } = await getReaderDetail(readerId);
    setReader(data);
    setTaps(recentTaps);
    if (data) {
      setLabel(data.label || '');
      setLocation(data.location || '');
      setLat(data.lat != null ? String(data.lat) : '');
      setLng(data.lng != null ? String(data.lng) : '');
      setRadiusM(data.radius_m != null ? String(data.radius_m) : '');
    }
    setLoading(false);
  }, [readerId]);

  useFocusEffect(React.useCallback(() => { load(); }, [load]));

  const handleSave = async () => {
    setSaving(true);
    const { error } = await updateReaderGeofence(readerId, {
      label: label.trim() || null,
      location: location.trim() || null,
      lat: lat.trim() ? Number(lat) : null,
      lng: lng.trim() ? Number(lng) : null,
      radiusM: radiusM.trim() ? Number(radiusM) : null,
    });
    setSaving(false);
    if (error) { Alert.alert('Could not save', error.message); return; }
    Alert.alert('Saved', 'Reader updated.');
    load();
  };

  if (loading) {
    return (
      <ScreenWrapper>
        <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: theme.spacing.lg }} />
      </ScreenWrapper>
    );
  }

  if (!reader) {
    return (
      <ScreenWrapper>
        <Card>
          <Text style={styles.emptyText}>Reader not found.</Text>
        </Card>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      <SectionHeader title={readerLabel || reader.mac_address} subtitle={reader.mac_address} />

      <Card style={{ marginBottom: theme.spacing.lg }}>
        <Text style={styles.formLabel}>Location & Geofence</Text>
        <TextField label="Label" value={label} onChangeText={setLabel} editable={canEdit} />
        <TextField label="Location" value={location} onChangeText={setLocation} editable={canEdit} placeholder="e.g. Building A, Ground Floor" />
        <TextField label="Latitude" value={lat} onChangeText={setLat} editable={canEdit} keyboardType="numeric" />
        <TextField label="Longitude" value={lng} onChangeText={setLng} editable={canEdit} keyboardType="numeric" />
        <TextField label="Geofence radius (meters)" value={radiusM} onChangeText={setRadiusM} editable={canEdit} keyboardType="numeric" />
        {canEdit ? (
          <Button title={saving ? 'Saving…' : 'Save Changes'} onPress={handleSave} loading={saving} />
        ) : (
          <Text style={styles.readOnlyNote}>Only super admins can edit reader location/geofence.</Text>
        )}
      </Card>

      <SectionHeader title="Recent Taps" subtitle={`Last ${taps.length}`} />
      {taps.length === 0 ? (
        <Card>
          <Text style={styles.emptyText}>No taps recorded yet.</Text>
        </Card>
      ) : (
        taps.map((t) => (
          <Card key={t.id}>
            <Text style={styles.tapMeta}>{new Date(t.tapped_at).toLocaleString()}</Text>
            <Text style={styles.tapUid}>NFC UID: {t.nfc_uid}</Text>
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
  readOnlyNote: {
    color: theme.colors.textTertiary,
    fontSize: theme.fonts.sizes.xs,
  },
  emptyText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.md,
    textAlign: 'center',
  },
  tapMeta: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.sm,
    fontWeight: '600',
  },
  tapUid: {
    color: theme.colors.textTertiary,
    fontSize: theme.fonts.sizes.xs,
    marginTop: 2,
  },
});
