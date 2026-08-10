import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { theme } from '../theme/colors';
import { Card } from './Card';
import { StatusBadge } from './Badge';
import AvatarInitials from './AvatarInitials';

export const UserListItem = ({ user, onPress }) => {
  const ringLabel = user.rings?.length
    ? `${user.rings.length} ring${user.rings.length > 1 ? 's' : ''} · ${user.rings[0].ring_id}`
    : 'No ring paired';

  return (
    <Card onPress={onPress} pressable>
      <View style={styles.itemContainer}>
        <AvatarInitials name={user.name} imageUrl={user.avatarUrl} size="md" />
        <View style={[styles.itemMain, styles.itemMainWithAvatar]}>
          <Text style={styles.itemName} numberOfLines={1}>
            {user.name}
          </Text>
          <Text style={styles.itemEmail} numberOfLines={1}>
            {user.email}
          </Text>
          <Text style={styles.itemMeta}>
            {ringLabel}
          </Text>
        </View>
        <View style={styles.itemStatus}>
          <Text style={styles.balanceValue}>${Number(user.balance || 0).toFixed(2)}</Text>
          <Text style={styles.balanceLabel}>balance</Text>
        </View>
      </View>
    </Card>
  );
};

export const RingListItem = ({ ring, owner, onPress }) => {
  return (
    <Card onPress={onPress} pressable>
      <View style={styles.itemContainer}>
        <View style={styles.itemMain}>
          <Text style={styles.itemName} numberOfLines={1}>
            {ring.model}
          </Text>
          <Text style={styles.itemEmail} numberOfLines={1}>
            SN: {ring.serialNumber}
          </Text>
          <Text style={styles.itemMeta}>
            Owner: {owner?.name || 'Unknown'}
          </Text>
        </View>
        <View style={styles.itemStatus}>
          <StatusBadge status={ring.status} size="sm" />
        </View>
      </View>
    </Card>
  );
};

export const LogListItem = ({ log }) => {
  return (
    <Card>
      <View style={styles.logHeader}>
        <AvatarInitials name={log.actorName || 'Unknown'} imageUrl={log.actorAvatarUrl} size="sm" />
        <View style={styles.logMain}>
          <Text style={styles.logAction}>{formatActionName(log.action)}</Text>
          {log.actorName && <Text style={styles.logTarget}>by {log.actorName}</Text>}
          {log.targetName && !log.actorName && <Text style={styles.logTarget}>{log.targetName}</Text>}
        </View>
      </View>
      {log.details && <Text style={styles.logDetails}>{log.details}</Text>}
      <Text style={styles.logTime}>{formatTime(log.timestamp)}</Text>
    </Card>
  );
};

const formatActionName = (action) => {
  const names = {
    user_suspended: 'User Suspended',
    user_reactivated: 'User Reactivated',
    ring_force_unblocked: 'Ring Force Unblocked',
    wallet_disabled: 'Wallet Disabled',
    wallet_enabled: 'Wallet Enabled',
    transaction_limit_updated: 'Limit Updated',
    force_logout: 'Force Logout',
    ring_marked_stolen: 'Marked Stolen',
    ring_disabled_globally: 'Ring Disabled',
  };
  return names[action] || action;
};

const formatTime = (timestamp) => {
  const date = new Date(timestamp);
  return date.toLocaleString();
};

const styles = StyleSheet.create({
  itemContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemMain: {
    flex: 1,
  },
  itemMainWithAvatar: {
    marginLeft: theme.spacing.md,
  },
  itemName: {
    fontSize: theme.fonts.sizes.md,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xs,
  },
  itemEmail: {
    fontSize: theme.fonts.sizes.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  itemMeta: {
    fontSize: theme.fonts.sizes.xs,
    color: theme.colors.textTertiary,
  },
  itemStatus: {
    marginLeft: theme.spacing.lg,
    alignItems: 'flex-end',
  },
  balanceValue: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '800',
  },
  balanceLabel: {
    color: theme.colors.textTertiary,
    fontSize: theme.fonts.sizes.xs,
    marginTop: 2,
  },
  logHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  logBullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: theme.spacing.md,
  },
  logMain: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  logAction: {
    fontSize: theme.fonts.sizes.md,
    fontWeight: '600',
    color: theme.colors.textPrimary,
  },
  logTarget: {
    fontSize: theme.fonts.sizes.sm,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
  logDetails: {
    fontSize: theme.fonts.sizes.sm,
    color: theme.colors.textSecondary,
    marginVertical: theme.spacing.md,
  },
  logTime: {
    fontSize: theme.fonts.sizes.xs,
    color: theme.colors.textTertiary,
  },
});
