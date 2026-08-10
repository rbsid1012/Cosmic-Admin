import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, FlatList, Modal } from 'react-native';
import { format, parseISO } from 'date-fns';
import { useFocusEffect } from '@react-navigation/native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { SectionHeader, Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { TextField } from '../components/TextField';
import { theme } from '../theme/colors';
import { useAuth } from '../context/AuthContext';
import {
  getWorldChatMessages,
  hideWorldChatMessage,
  muteWorldChatUser,
  unmuteWorldChatUser,
  getMutedUsers,
} from '../services/adminData';

const DEFAULT_MUTE_REASON = 'Muted by admin for chat conduct';

// Local confirm/prompt modals, styled like AdminActionDialog.js (Card inside
// a Modal overlay) but without its password+OTP re-auth steps — that flow is
// wired to the legacy mock apiClient (src/services/api.js), not Supabase,
// and isn't used anywhere in the app today. These call adminData.js directly.
const ConfirmModal = ({ visible, title, message, confirmLabel, onCancel, onConfirm, loading }) => (
  <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
    <View style={styles.overlay}>
      <Card style={styles.dialogCard}>
        <Text style={styles.dialogTitle}>{title}</Text>
        <Text style={styles.dialogMessage}>{message}</Text>
        <View style={styles.dialogButtonRow}>
          <Button title="Cancel" onPress={onCancel} variant="secondary" style={{ flex: 1 }} disabled={loading} />
          <Button title={loading ? 'Working…' : confirmLabel} onPress={onConfirm} variant="danger" style={{ flex: 1 }} disabled={loading} />
        </View>
      </Card>
    </View>
  </Modal>
);

const MuteModal = ({ visible, targetName, reason, onChangeReason, onCancel, onConfirm, loading }) => (
  <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
    <View style={styles.overlay}>
      <Card style={styles.dialogCard}>
        <Text style={styles.dialogTitle}>Mute {targetName}?</Text>
        <TextField
          label="Reason"
          placeholder={DEFAULT_MUTE_REASON}
          value={reason}
          onChangeText={onChangeReason}
          multiline
          numberOfLines={2}
          style={{ marginBottom: theme.spacing.md }}
        />
        <View style={styles.dialogButtonRow}>
          <Button title="Cancel" onPress={onCancel} variant="secondary" style={{ flex: 1 }} disabled={loading} />
          <Button title={loading ? 'Muting…' : 'Mute'} onPress={onConfirm} variant="danger" style={{ flex: 1 }} disabled={loading} />
        </View>
      </Card>
    </View>
  </Modal>
);

export default function ChatModerationScreen() {
  const { state } = useAuth();
  const adminUserId = state.user?.authUserId;

  const [messages, setMessages] = React.useState([]);
  const [mutedUsers, setMutedUsers] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState(null);
  const [busyId, setBusyId] = React.useState(null);

  const [hideTarget, setHideTarget] = React.useState(null);
  const [muteTarget, setMuteTarget] = React.useState(null);
  const [muteReason, setMuteReason] = React.useState('');

  const load = React.useCallback(async () => {
    setLoading(true);
    const [messagesRes, mutedRes] = await Promise.all([
      getWorldChatMessages(100),
      getMutedUsers(),
    ]);
    setMessages(messagesRes.data || []);
    setMutedUsers(mutedRes.data || []);
    setLoadError(messagesRes.error?.message || mutedRes.error?.message || null);
    setLoading(false);
  }, []);

  useFocusEffect(React.useCallback(() => { load(); }, [load]));

  const handleHide = async () => {
    if (!hideTarget) return;
    setBusyId(hideTarget.id);
    const { error } = await hideWorldChatMessage(hideTarget.id, adminUserId);
    setBusyId(null);
    setHideTarget(null);
    if (error) {
      setLoadError(error.message);
      return;
    }
    setMessages((prev) => prev.map((m) => (m.id === hideTarget.id ? { ...m, is_hidden: true } : m)));
  };

  const handleMute = async () => {
    if (!muteTarget) return;
    setBusyId(`mute-${muteTarget.user_id}`);
    const { error } = await muteWorldChatUser(muteTarget.user_id, adminUserId, muteReason.trim() || DEFAULT_MUTE_REASON);
    setBusyId(null);
    setMuteTarget(null);
    setMuteReason('');
    if (error) {
      setLoadError(error.message);
      return;
    }
    load();
  };

  const handleUnmute = async (userId) => {
    setBusyId(`unmute-${userId}`);
    const { error } = await unmuteWorldChatUser(userId);
    setBusyId(null);
    if (error) {
      setLoadError(error.message);
      return;
    }
    setMutedUsers((prev) => prev.filter((m) => m.user_id !== userId));
  };

  const renderMessage = ({ item }) => (
    <Card style={item.is_hidden ? [styles.messageCard, styles.messageCardHidden] : styles.messageCard}>
      <View style={styles.messageHeaderRow}>
        <Text style={styles.senderName} numberOfLines={1}>{item.senderName}</Text>
        {item.is_hidden && <Badge text="Hidden" color={theme.colors.error} />}
      </View>
      <Text style={styles.messageBody}>{item.body}</Text>
      <View style={styles.messageFooterRow}>
        <Text style={styles.messageTimestamp}>
          {item.created_at ? format(parseISO(item.created_at), 'MMM d, h:mm a') : ''}
        </Text>
        <View style={styles.messageActions}>
          {!item.is_hidden && (
            <Button
              title="Hide"
              onPress={() => setHideTarget(item)}
              variant="secondary"
              size="sm"
              style={{ marginRight: theme.spacing.sm }}
            />
          )}
          <Button
            title="Mute sender"
            onPress={() => { setMuteTarget(item); setMuteReason(''); }}
            variant="danger"
            size="sm"
          />
        </View>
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
        <Text style={styles.title}>Chat Moderation</Text>
        <Text style={styles.subtitle}>Recent world_chat_messages, including hidden</Text>
      </View>

      {loadError && (
        <Card error style={{ marginBottom: theme.spacing.md }}>
          <Text style={styles.errorText}>Couldn't load live data: {loadError}</Text>
        </Card>
      )}

      <FlatList
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        scrollEnabled={false}
        contentContainerStyle={{ paddingBottom: theme.spacing.lg }}
        ListEmptyComponent={(
          <Card>
            <Text style={styles.emptyText}>No messages yet.</Text>
          </Card>
        )}
      />

      <SectionHeader title="Muted Users" subtitle={`${mutedUsers.length} muted`} />
      {mutedUsers.length === 0 ? (
        <Card>
          <Text style={styles.emptyText}>No one is muted.</Text>
        </Card>
      ) : (
        mutedUsers.map((m) => (
          <Card key={m.user_id} style={styles.mutedCard}>
            <View style={styles.mutedRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.mutedName} numberOfLines={1}>{m.name}</Text>
                <Text style={styles.mutedReason} numberOfLines={2}>{m.reason || 'No reason given'}</Text>
                <Text style={styles.mutedMeta}>
                  {m.expires_at ? `Until ${format(parseISO(m.expires_at), 'MMM d, h:mm a')}` : 'Permanent'}
                </Text>
              </View>
              <Button
                title="Unmute"
                onPress={() => handleUnmute(m.user_id)}
                variant="secondary"
                size="sm"
                loading={busyId === `unmute-${m.user_id}`}
              />
            </View>
          </Card>
        ))
      )}

      <ConfirmModal
        visible={!!hideTarget}
        title="Hide this message?"
        message="It will be marked hidden and removed from the public world chat feed."
        confirmLabel="Hide"
        onCancel={() => setHideTarget(null)}
        onConfirm={handleHide}
        loading={!!hideTarget && busyId === hideTarget.id}
      />

      <MuteModal
        visible={!!muteTarget}
        targetName={muteTarget?.senderName || 'this user'}
        reason={muteReason}
        onChangeReason={setMuteReason}
        onCancel={() => { setMuteTarget(null); setMuteReason(''); }}
        onConfirm={handleMute}
        loading={!!muteTarget && busyId === `mute-${muteTarget.user_id}`}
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
  messageCard: {},
  messageCardHidden: {
    opacity: 0.6,
  },
  messageHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.xs,
  },
  senderName: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.sm,
    fontWeight: '700',
    flex: 1,
    marginRight: theme.spacing.sm,
  },
  messageBody: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.sm,
    marginBottom: theme.spacing.md,
  },
  messageFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  messageTimestamp: {
    color: theme.colors.textTertiary,
    fontSize: theme.fonts.sizes.xs,
  },
  messageActions: {
    flexDirection: 'row',
  },
  mutedCard: {
    marginBottom: theme.spacing.md,
  },
  mutedRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mutedName: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.sm,
    fontWeight: '700',
  },
  mutedReason: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.xs,
    marginTop: 2,
  },
  mutedMeta: {
    color: theme.colors.textTertiary,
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
