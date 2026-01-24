import React from 'react';
import { View, Text } from 'react-native';
import { theme } from '../theme/colors';

/**
 * Real-time activity indicator
 * Shows when new logs are coming in
 */
export const RealtimeIndicator = ({ isActive }) => {
  return (
    <View style={styles.indicatorContainer}>
      <View
        style={[
          styles.indicatorDot,
          isActive && styles.indicatorDotActive
        ]}
      />
      <Text style={styles.indicatorText}>
        {isActive ? 'LIVE' : 'OFFLINE'}
      </Text>
    </View>
  );
};

/**
 * Location status card
 * Shows active/idle status with user counts
 */
export const LocationStatusCard = ({ location, onPress }) => {
  const getStatusColor = (status) => {
    return status === 'active' ? theme.colors.success : theme.colors.inactive;
  };

  return (
    <View style={styles.statusCard}>
      <View style={styles.statusCardContent}>
        <View style={styles.statusLeft}>
          <Text style={styles.statusLocationName}>{location.name}</Text>
          <Text style={styles.statusLocationZone}>{location.zone}</Text>
        </View>
        <View
          style={[
            styles.statusDot,
            { backgroundColor: getStatusColor(location.status) }
          ]}
        />
      </View>
      <View style={styles.statusStats}>
        <Text style={styles.statusStat}>Active: {location.active_users}</Text>
        <Text style={styles.statusStat}>Total: {location.total_users}</Text>
      </View>
    </View>
  );
};

/**
 * Activity log item with real-time highlight
 */
export const ActivityLogItem = ({ log, isNew }) => {
  const getActionColor = (type) => {
    const colors = {
      entry: theme.colors.success,
      exit: theme.colors.warning,
      payment: theme.colors.primary,
      ring_used: theme.colors.error,
    };
    return colors[type] || theme.colors.textSecondary;
  };

  return (
    <View style={[styles.logItem, isNew && styles.logItemNew]}>
      <View style={styles.logTimeLeft}>
        <Text style={styles.logTime}>{log.timestamp}</Text>
      </View>
      <View style={styles.logDetails}>
        <Text style={styles.logUser}>{log.user_name}</Text>
        <View style={styles.logMeta}>
          <Text
            style={[
              styles.logAction,
              { color: getActionColor(log.action_type) }
            ]}
          >
            {log.action_type.toUpperCase()}
          </Text>
          <Text style={styles.logRing}>{log.ring_id}</Text>
        </View>
      </View>
      <View
        style={[
          styles.logStatus,
          {
            backgroundColor: log.status === 'success'
              ? 'rgba(16, 185, 129, 0.15)'
              : 'rgba(239, 68, 68, 0.15)'
          }
        ]}
      >
        <Text
          style={[
            styles.logStatusText,
            {
              color: log.status === 'success' 
                ? theme.colors.success 
                : theme.colors.error
            }
          ]}
        >
          {log.status === 'success' ? '✓' : '✗'}
        </Text>
      </View>
    </View>
  );
};

/**
 * Zone filter chip
 */
export const ZoneFilterChip = ({ zone, active, onPress }) => {
  return (
    <View
      style={[
        styles.zoneChip,
        active && styles.zoneChipActive
      ]}
    >
      <Text
        style={[
          styles.zoneChipText,
          active && styles.zoneChipTextActive
        ]}
      >
        {zone}
      </Text>
    </View>
  );
};

/**
 * Venue type badge
 */
export const VenueTypeBadge = ({ type }) => {
  const getBgColor = (venueType) => {
    const colors = {
      gate: 'rgba(59, 130, 246, 0.2)',
      cafe: 'rgba(99, 102, 241, 0.2)',
      office: 'rgba(245, 158, 11, 0.2)',
      hostel: 'rgba(16, 185, 129, 0.2)',
      event: 'rgba(239, 68, 68, 0.2)',
    };
    return colors[venueType] || 'rgba(161, 161, 161, 0.2)';
  };

  const getTextColor = (venueType) => {
    const colors = {
      gate: theme.colors.info,
      cafe: theme.colors.primary,
      office: theme.colors.warning,
      hostel: theme.colors.success,
      event: theme.colors.error,
    };
    return colors[venueType] || theme.colors.textSecondary;
  };

  return (
    <View style={[styles.venueBadge, { backgroundColor: getBgColor(type) }]}>
      <Text style={[styles.venueBadgeText, { color: getTextColor(type) }]}>
        {type}
      </Text>
    </View>
  );
};

/**
 * Statistics display card
 */
export const StatCard = ({ label, value, unit, highlight }) => {
  return (
    <View
      style={[
        styles.statDisplayCard,
        highlight && styles.statDisplayCardHighlight
      ]}
    >
      <Text style={styles.statDisplayLabel}>{label}</Text>
      <View style={styles.statDisplayRow}>
        <Text
          style={[
            styles.statDisplayValue,
            highlight && styles.statDisplayValueHighlight
          ]}
        >
          {value}
        </Text>
        {unit && <Text style={styles.statDisplayUnit}>{unit}</Text>}
      </View>
    </View>
  );
};

const styles = {
  indicatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  indicatorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.inactive,
  },
  indicatorDotActive: {
    backgroundColor: theme.colors.success,
  },
  indicatorText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.xs,
    fontWeight: '600',
  },
  statusCard: {
    backgroundColor: theme.colors.surfacePrimary,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
  statusCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  statusLeft: {
    flex: 1,
  },
  statusLocationName: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '600',
    marginBottom: 2,
  },
  statusLocationZone: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.xs,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  statusStats: {
    flexDirection: 'row',
    gap: 8,
  },
  statusStat: {
    color: theme.colors.textTertiary,
    fontSize: theme.fonts.sizes.xs,
  },
  logItem: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surfacePrimary,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 6,
    padding: 10,
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  logItemNew: {
    borderColor: theme.colors.success,
    borderWidth: 2,
  },
  logTimeLeft: {
    width: 50,
  },
  logTime: {
    color: theme.colors.textTertiary,
    fontSize: theme.fonts.sizes.xs,
    textAlign: 'center',
  },
  logDetails: {
    flex: 1,
  },
  logUser: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.sm,
    fontWeight: '500',
    marginBottom: 4,
  },
  logMeta: {
    flexDirection: 'row',
    gap: 8,
  },
  logAction: {
    fontSize: theme.fonts.sizes.xs,
    fontWeight: '600',
  },
  logRing: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.xs,
  },
  logStatus: {
    width: 30,
    height: 30,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logStatusText: {
    fontWeight: '700',
    fontSize: theme.fonts.sizes.sm,
  },
  zoneChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: theme.colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginRight: 8,
  },
  zoneChipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  zoneChipText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.xs,
    fontWeight: '500',
  },
  zoneChipTextActive: {
    color: theme.colors.textPrimary,
  },
  venueBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  venueBadgeText: {
    fontSize: theme.fonts.sizes.xs,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  statDisplayCard: {
    backgroundColor: theme.colors.surfacePrimary,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
  statDisplayCardHighlight: {
    borderColor: theme.colors.success,
    borderWidth: 2,
  },
  statDisplayLabel: {
    color: theme.colors.textTertiary,
    fontSize: theme.fonts.sizes.xs,
    marginBottom: 6,
  },
  statDisplayRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  statDisplayValue: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.xxl,
    fontWeight: '700',
  },
  statDisplayValueHighlight: {
    color: theme.colors.success,
  },
  statDisplayUnit: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
  },
};

export default {
  RealtimeIndicator,
  LocationStatusCard,
  ActivityLogItem,
  ZoneFilterChip,
  VenueTypeBadge,
  StatCard,
};
