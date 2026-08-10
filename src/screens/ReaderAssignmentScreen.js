import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { TextField } from '../components/TextField';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { theme } from '../theme/colors';
import { useAuth } from '../context/AuthContext';
import { getOrgReaders, getWorkshopSlots, assignReaderToSlot } from '../services/adminData';

const EVENT_LABELS = {
  'ai-workshop': 'AI Workshop',
  'business-workshop': 'Business Workshop',
};

// AdminActionDialog.js is a password+OTP re-auth flow wired to the legacy
// mock apiClient (src/services/api.js) — it's unused by any screen today and
// isn't connected to Supabase, so routing a real reader reassignment through
// it would either no-op or need adminSecurityService rewired for a new
// action type. This is a small local confirm modal instead, styled the same
// way (Card + Button inside a Modal) for a real yes/no gate before a write.
const ConfirmModal = ({ visible, title, message, onCancel, onConfirm, loading }) => (
  <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
    <View style={styles.overlay}>
      <Card style={styles.dialogCard}>
        <Text style={styles.dialogTitle}>{title}</Text>
        <Text style={styles.dialogMessage}>{message}</Text>
        <View style={styles.dialogButtonRow}>
          <Button title="Cancel" onPress={onCancel} variant="secondary" style={{ flex: 1 }} disabled={loading} />
          <Button title={loading ? 'Assigning…' : 'Reassign'} onPress={onConfirm} variant="danger" style={{ flex: 1 }} disabled={loading} />
        </View>
      </Card>
    </View>
  </Modal>
);

export default function ReaderAssignmentScreen({ route, navigation }) {
  const { workshopSlotId, eventSlug, slotNumber } = route.params || {};
  const { state } = useAuth();
  const adminUserId = state.user?.authUserId;

  const [readers, setReaders] = React.useState([]);
  const [slots, setSlots] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState(null);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [assigningId, setAssigningId] = React.useState(null);
  const [pendingReader, setPendingReader] = React.useState(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    const [readersRes, slotsRes] = await Promise.all([
      getOrgReaders(),
      getWorkshopSlots(),
    ]);
    setReaders(readersRes.data || []);
    setSlots(slotsRes.data || []);
    setLoadError(readersRes.error?.message || slotsRes.error?.message || null);
    setLoading(false);
  }, []);

  useFocusEffect(React.useCallback(() => { load(); }, [load]));

  const currentSlot = slots.find((s) => s.id === workshopSlotId);

  const slotByReaderId = React.useMemo(() => {
    const map = {};
    for (const s of slots) {
      if (s.assignment?.readerId) map[s.assignment.readerId] = s;
    }
    return map;
  }, [slots]);

  const filteredReaders = React.useMemo(() => {
    if (!searchQuery) return readers;
    const q = searchQuery.toLowerCase();
    return readers.filter(
      (r) => r.label?.toLowerCase().includes(q) || r.mac_address?.toLowerCase().includes(q)
    );
  }, [readers, searchQuery]);

  const doAssign = async (readerId) => {
    setAssigningId(readerId);
    const { error } = await assignReaderToSlot(workshopSlotId, readerId, adminUserId);
    setAssigningId(null);
    setPendingReader(null);
    if (error) {
      setLoadError(error.message);
      return;
    }
    navigation.goBack();
  };

  const handlePressReader = (reader) => {
    const assignedElsewhere = slotByReaderId[reader.id] && slotByReaderId[reader.id].id !== workshopSlotId;
    if (assignedElsewhere) {
      setPendingReader(reader);
      return;
    }
    doAssign(reader.id);
  };

  const renderReader = ({ item }) => {
    const assignedSlot = slotByReaderId[item.id];
    const isCurrentSlot = assignedSlot?.id === workshopSlotId;
    const isBusy = assigningId === item.id;

    return (
      <TouchableOpacity onPress={() => handlePressReader(item)} disabled={isBusy}>
        <Card style={styles.readerCard}>
          <View style={styles.readerRow}>
            <View style={styles.readerIcon}>
              <Ionicons name="hardware-chip-outline" size={22} color={theme.colors.textPrimary} />
            </View>
            <View style={{ flex: 1, marginLeft: theme.spacing.md }}>
              <Text style={styles.readerLabel} numberOfLines={1}>{item.label || 'Unnamed reader'}</Text>
              <Text style={styles.readerMac} numberOfLines={1}>{item.mac_address || '—'}</Text>
            </View>
            {isCurrentSlot && <Badge text="Current" color={theme.colors.primary} />}
            {!isCurrentSlot && assignedSlot && (
              <Badge
                text={`Slot ${assignedSlot.slotNumber}`}
                color={theme.colors.textSecondary}
              />
            )}
            {isBusy && <ActivityIndicator size="small" color={theme.colors.primary} style={{ marginLeft: theme.spacing.sm }} />}
          </View>
        </Card>
      </TouchableOpacity>
    );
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
    <ScreenWrapper scrollable={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Assign Reader</Text>
        <Text style={styles.subtitle}>
          {EVENT_LABELS[eventSlug] || eventSlug || currentSlot?.eventSlug} · Slot {slotNumber ?? currentSlot?.slotNumber}
        </Text>
      </View>

      {loadError && (
        <Card error style={{ marginBottom: theme.spacing.md }}>
          <Text style={styles.errorText}>Couldn't load live data: {loadError}</Text>
        </Card>
      )}

      <TextField
        placeholder="Search by label or MAC address"
        value={searchQuery}
        onChangeText={setSearchQuery}
        style={{ marginBottom: theme.spacing.md }}
      />

      <Text style={styles.resultCount}>
        {filteredReaders.length} reader{filteredReaders.length !== 1 ? 's' : ''} found
      </Text>

      <FlatList
        data={filteredReaders}
        renderItem={renderReader}
        keyExtractor={(item) => item.id}
        scrollEnabled={false}
        contentContainerStyle={{ paddingBottom: theme.spacing.xl }}
        ListEmptyComponent={(
          <Card>
            <Text style={styles.emptyText}>No readers found.</Text>
          </Card>
        )}
      />

      <ConfirmModal
        visible={!!pendingReader}
        title="Reassign reader?"
        message={pendingReader ? `${pendingReader.label || pendingReader.mac_address} is already assigned to slot ${slotByReaderId[pendingReader.id]?.slotNumber}. Reassigning it here will remove it from that slot.` : ''}
        onCancel={() => setPendingReader(null)}
        onConfirm={() => pendingReader && doAssign(pendingReader.id)}
        loading={!!pendingReader && assigningId === pendingReader.id}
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
  header: {
    marginBottom: theme.spacing.lg,
  },
  title: {
    fontSize: theme.fonts.sizes.xxl,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    fontSize: theme.fonts.sizes.sm,
    color: theme.colors.textSecondary,
  },
  errorText: {
    color: theme.colors.error,
    fontSize: theme.fonts.sizes.sm,
  },
  resultCount: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
    marginBottom: theme.spacing.md,
  },
  emptyText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
    textAlign: 'center',
  },
  readerCard: {
    marginBottom: theme.spacing.md,
  },
  readerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  readerIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.surfaceTertiary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  readerLabel: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '700',
  },
  readerMac: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.xs,
    marginTop: 2,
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
  dialogMessage: {
    fontSize: theme.fonts.sizes.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.lg,
    lineHeight: 20,
  },
  dialogButtonRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
});
