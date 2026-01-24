import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Text,
} from 'react-native';
import { theme } from '../theme/colors';
import { ScreenWrapper } from '../components/ScreenWrapper';
import CustomHeader from '../components/CustomHeader';
import { Badge } from '../components/Badge';
import locationService from '../services/locationService';
import { formatDistanceToNow, parseISO } from 'date-fns';

const LocationDetailScreen = ({ route, navigation }) => {
  const { locationId, locationName } = route.params;
  const [locationDetail, setLocationDetail] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTimeRange, setSelectedTimeRange] = useState('all');
  const [selectedActivityType, setSelectedActivityType] = useState('all');
  const [realTimeLogs, setRealTimeLogs] = useState([]);

  useEffect(() => {
    loadLocationDetail();
  }, []);

  const loadLocationDetail = async () => {
    try {
      setLoading(true);
      const result = await locationService.getLocationDetail(locationId);
      if (result.status === 'success') {
        setLocationDetail(result.data.location);
        setLogs(result.data.logs);
      }
    } catch (error) {
      console.error('Error loading location detail:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadLocationDetail();
    setRefreshing(false);
  };

  // Subscribe to real-time logs
  useEffect(() => {
    const unsubscribe = locationService.subscribeToActivityLogs(
      locationId,
      (newLog) => {
        setRealTimeLogs(prev => [newLog, ...prev].slice(0, 100));
        setLogs(prev => [newLog, ...prev].slice(0, 100));
      }
    );

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [locationId]);

  const filteredLogs = logs.filter(log => {
    if (selectedActivityType !== 'all' && log.action_type !== selectedActivityType) {
      return false;
    }
    return true;
  });

  const getActionTypeColor = (type) => {
    const colors = {
      entry: theme.colors.success,
      exit: theme.colors.warning,
      payment: theme.colors.primary,
      ring_used: theme.colors.error,
    };
    return colors[type] || theme.colors.textSecondary;
  };

  const getActionTypeLabel = (type) => {
    const labels = {
      entry: 'ENTRY',
      exit: 'EXIT',
      payment: 'PAYMENT',
      ring_used: 'RING USED',
    };
    return labels[type] || type;
  };

  const getStatusIcon = (status) => {
    return status === 'success' ? '✓' : '✗';
  };

  const renderLogItem = ({ item, index }) => {
    const isNew = realTimeLogs.find(log => log.id === item.id);
    
    return (
      <View
        style={[
          styles.logRow,
          isNew && styles.logRowNew
        ]}
      >
        <View style={styles.logTime}>
          <Text style={styles.logTimestamp}>
            {formatDistanceToNow(parseISO(item.timestamp), { addSuffix: true })}
          </Text>
        </View>

        <View style={styles.logContent}>
          <View style={styles.logHeaderRow}>
            <Text style={styles.logUser}>{item.user_name}</Text>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: item.status === 'success' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)' }
              ]}
            >
              <Text
                style={[
                  styles.statusIcon,
                  { color: item.status === 'success' ? theme.colors.success : theme.colors.error }
                ]}
              >
                {getStatusIcon(item.status)}
              </Text>
              <Text
                style={[
                  styles.statusText,
                  { color: item.status === 'success' ? theme.colors.success : theme.colors.error }
                ]}
              >
                {item.status.toUpperCase()}
              </Text>
            </View>
          </View>

          <View style={styles.logDetailsRow}>
            <Text style={styles.logDetail}>Action: <Text style={{ color: getActionTypeColor(item.action_type) }}>
              {getActionTypeLabel(item.action_type)}
            </Text></Text>
            <Text style={styles.logDetail}>{item.ring_id}</Text>
          </View>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <ScreenWrapper>
        <CustomHeader title="Location Details" showBack />
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      </ScreenWrapper>
    );
  }

  if (!locationDetail) {
    return (
      <ScreenWrapper>
        <CustomHeader title="Location Details" showBack />
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>Location not found</Text>
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      <CustomHeader title={locationName} showBack />

      <ScrollView
        style={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Location Header */}
        <View style={styles.headerSection}>
          <Text style={styles.headerTitle}>{locationDetail.name}</Text>
          <Text style={styles.headerZone}>{locationDetail.zone}</Text>
        </View>

        {/* Venue Type & Time Window */}
        <View style={styles.infoGrid}>
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Venue Type</Text>
            <Badge
              text={locationDetail.venue_type}
              color={getVenueTypeColor(locationDetail.venue_type)}
              backgroundColor={getVenueTypeBgColor(locationDetail.venue_type)}
            />
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Active Hours</Text>
            <Text style={styles.infoValue}>
              {locationDetail.time_window_from} - {locationDetail.time_window_to}
            </Text>
          </View>
        </View>

        {/* User Statistics */}
        <View style={styles.statsSection}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Total Users Assigned</Text>
            <Text style={styles.statNumber}>{locationDetail.total_users_assigned}</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Active Now</Text>
            <Text style={[styles.statNumber, { color: theme.colors.success }]}>
              {locationDetail.active_users_count}
            </Text>
          </View>
        </View>

        {/* Activity Filters */}
        <View style={styles.filterSection}>
          <Text style={styles.filterTitle}>Filter Activity</Text>

          <View style={styles.filterRow}>
            <Text style={styles.filterLabel}>Activity Type:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
              {['all', 'entry', 'exit', 'payment', 'ring_used'].map(type => (
                <TouchableOpacity
                  key={type}
                  onPress={() => setSelectedActivityType(type)}
                  style={[
                    styles.filterChip,
                    selectedActivityType === type && styles.filterChipActive
                  ]}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      selectedActivityType === type && styles.filterChipTextActive
                    ]}
                  >
                    {type === 'all' ? 'All' : getActionTypeLabel(type)}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>

        {/* Activity Logs Header */}
        <View style={styles.logsHeader}>
          <Text style={styles.logsTitle}>Recent Activity</Text>
          <Text style={styles.logsCount}>{filteredLogs.length} logs</Text>
        </View>

        {/* Activity Logs List */}
        <View style={styles.logsList}>
          {filteredLogs.length > 0 ? (
            <FlatList
              data={filteredLogs}
              renderItem={renderLogItem}
              keyExtractor={(item, idx) => `${item.id}_${idx}`}
              scrollEnabled={false}
              contentContainerStyle={styles.logsContent}
            />
          ) : (
            <View style={styles.emptyLogs}>
              <Text style={styles.emptyLogsText}>No activity logs found</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
};

const getVenueTypeColor = (type) => {
  const colors = {
    gate: theme.colors.info,
    cafe: theme.colors.primary,
    office: theme.colors.warning,
    hostel: theme.colors.success,
    event: theme.colors.error
  };
  return colors[type] || theme.colors.textSecondary;
};

const getVenueTypeBgColor = (type) => {
  const colors = {
    gate: 'rgba(59, 130, 246, 0.1)',
    cafe: 'rgba(99, 102, 241, 0.1)',
    office: 'rgba(245, 158, 11, 0.1)',
    hostel: 'rgba(16, 185, 129, 0.1)',
    event: 'rgba(239, 68, 68, 0.1)'
  };
  return colors[type] || 'rgba(161, 161, 161, 0.1)';
};

const styles = {
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerSection: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  headerTitle: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.xxl,
    fontWeight: '700',
    marginBottom: 4,
  },
  headerZone: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.md,
  },
  infoGrid: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  infoCard: {
    flex: 1,
    backgroundColor: theme.colors.surfacePrimary,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  infoLabel: {
    color: theme.colors.textTertiary,
    fontSize: theme.fonts.sizes.xs,
    marginBottom: 6,
  },
  infoValue: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.sm,
    fontWeight: '600',
  },
  statsSection: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: theme.colors.surfacePrimary,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  statLabel: {
    color: theme.colors.textTertiary,
    fontSize: theme.fonts.sizes.xs,
    marginBottom: 6,
  },
  statNumber: {
    color: theme.colors.primary,
    fontSize: theme.fonts.sizes.xxl,
    fontWeight: '700',
  },
  filterSection: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: theme.colors.border,
  },
  filterTitle: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.sm,
    fontWeight: '600',
    marginBottom: 10,
  },
  filterRow: {
    gap: 10,
  },
  filterLabel: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.xs,
  },
  filterScroll: {
    flexDirection: 'row',
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  filterChipText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.xs,
    fontWeight: '500',
  },
  filterChipTextActive: {
    color: theme.colors.textPrimary,
  },
  logsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  logsTitle: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '600',
  },
  logsCount: {
    color: theme.colors.textTertiary,
    fontSize: theme.fonts.sizes.xs,
  },
  logsList: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  logsContent: {
    gap: 8,
  },
  logRow: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surfacePrimary,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 6,
    padding: 10,
    gap: 10,
  },
  logRowNew: {
    borderColor: theme.colors.success,
    borderWidth: 2,
  },
  logTime: {
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 60,
  },
  logTimestamp: {
    color: theme.colors.textTertiary,
    fontSize: theme.fonts.sizes.xs,
    textAlign: 'center',
  },
  logContent: {
    flex: 1,
  },
  logHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  logUser: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.sm,
    fontWeight: '500',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    gap: 4,
  },
  statusIcon: {
    fontSize: theme.fonts.sizes.sm,
    fontWeight: '700',
  },
  statusText: {
    fontSize: theme.fonts.sizes.xs,
    fontWeight: '600',
  },
  logDetailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logDetail: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.xs,
  },
  emptyLogs: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 30,
  },
  emptyLogsText: {
    color: theme.colors.textTertiary,
    fontSize: theme.fonts.sizes.md,
  },
  errorText: {
    color: theme.colors.error,
    fontSize: theme.fonts.sizes.md,
  },
};

export default LocationDetailScreen;
