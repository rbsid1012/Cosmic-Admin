import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, FlatList, Modal } from 'react-native';
import { format, parseISO, formatDistanceToNowStrict } from 'date-fns';
import { useFocusEffect } from '@react-navigation/native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { TextField } from '../components/TextField';
import SegmentedToggle from '../components/SegmentedToggle';
import { theme } from '../theme/colors';
import { useAuth } from '../context/AuthContext';
import { getComplaints, updateComplaintStatus } from '../services/adminData';

const STATUS_FILTERS = [
  { label: 'All', value: 'all' },
  { label: 'Open', value: 'open' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Resolved', value: 'resolved' },
];

const CATEGORY_FILTERS = [
  { label: 'All', value: 'all' },
  { label: 'Reader', value: 'reader' },
  { label: 'User', value: 'user' },
  { label: 'Ring', value: 'ring' },
  { label: 'Other', value: 'other' },
];

const STATUS_OPTIONS = [
  { label: 'Open', value: 'open' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Resolved', value: 'resolved' },
];

// Status borrows red at two weights for "needs attention" (open/in_progress);
// resolved reads as plain neutral text — same "good states are neutral" rule
// as the rest of this app's palette (see theme/colors.js).
const STATUS_COLOR = {
  open: theme.colors.error,
  in_progress: theme.colors.warning,
  resolved: theme.colors.success,
};

const STATUS_LABEL = {
  open: 'Open',
  in_progress: 'In Progress',
  resolved: 'Resolved',
};

const CATEGORY_LABEL = {
  reader: 'Reader',
  user: 'User',
  ring: 'Ring',
  other: 'Other',
};

const formatRelative = (value) => {
  if (!value) return '';
  try {
    return `${formatDistanceToNowStrict(parseISO(value))} ago`;
  } catch (e) {
    return '';
  }
};

const DetailModal = ({ visible, complaint, status, onChangeStatus, notes, onChangeNotes, onCancel, onSave, saving }) => (
  <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
    <View style={styles.overlay}>
      <Card style={styles.dialogCard}>
        <View style={styles.dialogHeaderRow}>
          <Badge text={CATEGORY_LABEL[complaint?.category] || complaint?.category} color={theme.colors.textSecondary} />
          <Text style={styles.dialogSubmitter} numberOfLines={1}>{complaint?.submitterName}</Text>
        </View>

        <Text style={styles.dialogDescription}>{complaint?.description}</Text>
        <Text style={styles.dialogMeta}>
          Filed {complaint?.created_at ? format(parseISO(complaint.created_at), 'MMM d, yyyy · h:mm a') : ''}
        </Text>

        <Text style={styles.label}>Status</Text>
        <SegmentedToggle
          options={STATUS_OPTIONS}
          value={status}
          onChange={onChangeStatus}
          style={{ alignSelf: 'flex-start', marginBottom: theme.spacing.lg }}
        />

        <TextField
          label="Admin notes"
          placeholder="Internal notes (not visible to the submitter)"
          value={notes}
          onChangeText={onChangeNotes}
          multiline
          numberOfLines={3}
        />

        <View style={styles.dialogButtonRow}>
          <Button title="Cancel" onPress={onCancel} variant="secondary" style={{ flex: 1 }} disabled={saving} />
          <Button title={saving ? 'Saving…' : 'Save'} onPress={onSave} variant="primary" style={{ flex: 1 }} disabled={saving} />
        </View>
      </Card>
    </View>
  </Modal>
);

export default function ComplaintsScreen() {
  const { state } = useAuth();
  const adminUserId = state.user?.authUserId;

  const [complaints, setComplaints] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState(null);
  const [statusFilter, setStatusFilter] = React.useState('all');
  const [categoryFilter, setCategoryFilter] = React.useState('all');

  const [detailTarget, setDetailTarget] = React.useState(null);
  const [detailStatus, setDetailStatus] = React.useState('open');
  const [detailNotes, setDetailNotes] = React.useState('');
  const [saving, setSaving] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    const { data, error } = await getComplaints({
      status: statusFilter === 'all' ? undefined : statusFilter,
      category: categoryFilter === 'all' ? undefined : categoryFilter,
    });
    setComplaints(data || []);
    setLoadError(error?.message || null);
    setLoading(false);
  }, [statusFilter, categoryFilter]);

  useFocusEffect(React.useCallback(() => { load(); }, [load]));

  const openDetail = (complaint) => {
    setDetailTarget(complaint);
    setDetailStatus(complaint.status);
    setDetailNotes(complaint.admin_notes || '');
  };

  const closeDetail = () => {
    setDetailTarget(null);
    setDetailNotes('');
  };

  const handleSave = async () => {
    if (!detailTarget) return;
    setSaving(true);
    const { error } = await updateComplaintStatus(detailTarget.id, detailStatus, detailNotes.trim(), adminUserId);
    setSaving(false);
    if (error) {
      setLoadError(error.message);
      return;
    }
    closeDetail();
    load();
  };

  const renderComplaint = ({ item }) => (
    <Card style={styles.complaintCard} pressable onPress={() => openDetail(item)}>
      <View style={styles.complaintHeaderRow}>
        <Badge text={CATEGORY_LABEL[item.category] || item.category} color={theme.colors.textSecondary} />
        <Badge text={STATUS_LABEL[item.status] || item.status} color={STATUS_COLOR[item.status] || theme.colors.textSecondary} />
      </View>
      <Text style={styles.complaintDescription} numberOfLines={2}>{item.description}</Text>
      <View style={styles.complaintFooterRow}>
        <Text style={styles.complaintSubmitter} numberOfLines={1}>{item.submitterName}</Text>
        <Text style={styles.complaintTime}>{formatRelative(item.created_at)}</Text>
      </View>
    </Card>
  );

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
        <Text style={styles.title}>Complaints</Text>
        <Text style={styles.subtitle}>{complaints.length} shown</Text>
      </View>

      {loadError && (
        <Card error style={{ marginBottom: theme.spacing.md }}>
          <Text style={styles.errorText}>Couldn't load live data: {loadError}</Text>
        </Card>
      )}

      <SegmentedToggle options={STATUS_FILTERS} value={statusFilter} onChange={setStatusFilter} style={styles.filterToggle} />
      <SegmentedToggle options={CATEGORY_FILTERS} value={categoryFilter} onChange={setCategoryFilter} style={styles.filterToggle} />

      <FlatList
        data={complaints}
        renderItem={renderComplaint}
        keyExtractor={(item) => item.id}
        scrollEnabled={false}
        contentContainerStyle={{ paddingBottom: theme.spacing.lg }}
        ListEmptyComponent={(
          <Card>
            <Text style={styles.emptyText}>No complaints match this filter.</Text>
          </Card>
        )}
      />

      <DetailModal
        visible={!!detailTarget}
        complaint={detailTarget}
        status={detailStatus}
        onChangeStatus={setDetailStatus}
        notes={detailNotes}
        onChangeNotes={setDetailNotes}
        onCancel={closeDetail}
        onSave={handleSave}
        saving={saving}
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
  emptyText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
    textAlign: 'center',
  },
  filterToggle: {
    alignSelf: 'flex-start',
    marginBottom: theme.spacing.md,
  },
  complaintCard: {},
  complaintHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
  },
  complaintDescription: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.sm,
    marginBottom: theme.spacing.md,
  },
  complaintFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  complaintSubmitter: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.xs,
    fontWeight: '600',
    flex: 1,
    marginRight: theme.spacing.sm,
  },
  complaintTime: {
    color: theme.colors.textTertiary,
    fontSize: theme.fonts.sizes.xs,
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
  dialogHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
  },
  dialogSubmitter: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
    fontWeight: '600',
    flex: 1,
    marginLeft: theme.spacing.sm,
    textAlign: 'right',
  },
  dialogDescription: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    lineHeight: 22,
    marginBottom: theme.spacing.sm,
  },
  dialogMeta: {
    color: theme.colors.textTertiary,
    fontSize: theme.fonts.sizes.xs,
    marginBottom: theme.spacing.lg,
  },
  label: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '600',
    marginBottom: theme.spacing.sm,
  },
  dialogButtonRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.sm,
  },
});
