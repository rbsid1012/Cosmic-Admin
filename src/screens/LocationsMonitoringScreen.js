import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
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

const LocationsListScreen = ({ navigation }) => {
  const [locations, setLocations] = useState([]);
  const [filteredLocations, setFilteredLocations] = useState([]);
  const [zones, setZones] = useState([]);
  const [selectedZone, setSelectedZone] = useState('All');
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [realTimeUpdates, setRealTimeUpdates] = useState({});

  // Fetch initial data
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      
      // Fetch locations
      const locResult = await locationService.getAllLocations();
      if (locResult.status === 'success') {
        setLocations(locResult.data);
        setFilteredLocations(locResult.data);
      }

      // Fetch zones
      const zoneResult = await locationService.getZones();
      if (zoneResult.status === 'success') {
        setZones(['All', ...zoneResult.data]);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadInitialData();
    setRefreshing(false);
  };

  // Filter locations
  useEffect(() => {
    let filtered = locations;

    if (selectedZone !== 'All') {
      filtered = filtered.filter(loc => loc.zone === selectedZone);
    }

    if (searchText.trim()) {
      const search = searchText.toLowerCase();
      filtered = filtered.filter(
        loc => 
          loc.name.toLowerCase().includes(search) ||
          loc.zone.toLowerCase().includes(search)
      );
    }

    setFilteredLocations(filtered);
  }, [selectedZone, searchText, locations]);

  // Subscribe to real-time updates for locations
  useEffect(() => {
    const subscriptions = {};

    locations.forEach(location => {
      const unsubscribe = locationService.subscribeToLocationUpdates(
        location.id,
        (update) => {
          setRealTimeUpdates(prev => ({
            ...prev,
            [location.id]: update.new
          }));
        }
      );
      subscriptions[location.id] = unsubscribe;
    });

    return () => {
      Object.values(subscriptions).forEach(unsub => {
        if (unsub) unsub();
      });
    };
  }, [locations]);

  const getStatusColor = (status) => {
    return status === 'active' ? theme.colors.success : theme.colors.inactive;
  };

  const renderLocationItem = ({ item }) => {
    const realtimeData = realTimeUpdates[item.id] || item;
    const activeUsers = realtimeData.active_users || item.active_users;
    const lastActivity = formatDistanceToNow(
      parseISO(realtimeData.last_activity || item.last_activity),
      { addSuffix: true }
    );

    return (
      <TouchableOpacity
        onPress={() => navigation.navigate('LocationDetail', { locationId: item.id, locationName: item.name })}
        activeOpacity={0.7}
      >
        <View style={styles.locationCard}>
          {/* Header with name and status */}
          <View style={styles.cardHeader}>
            <View style={styles.locationInfo}>
              <Text style={styles.locationName}>{item.name}</Text>
              <Text style={styles.locationZone}>{item.zone}</Text>
            </View>
            <View
              style={[
                styles.statusIndicator,
                { backgroundColor: getStatusColor(realtimeData.status || item.status) }
              ]}
            />
          </View>

          {/* Stats row */}
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Total Users</Text>
              <Text style={styles.statValue}>{item.total_users}</Text>
            </View>
            <View style={styles.statBoxHighlight}>
              <Text style={styles.statLabel}>Active Now</Text>
              <Text style={styles.statValueHighlight}>{activeUsers}</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Last Activity</Text>
              <Text style={styles.statValueSmall}>{lastActivity}</Text>
            </View>
          </View>

          {/* Venue type badge */}
          <View style={styles.badgeContainer}>
            <Badge
              text={item.venue_type}
              color={getVenueTypeColor(item.venue_type)}
              backgroundColor={getVenueTypeBgColor(item.venue_type)}
            />
          </View>
        </View>
      </TouchableOpacity>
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

  if (loading) {
    return (
      <ScreenWrapper>
        <CustomHeader title="Location Monitoring" showBack={false} />
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      <CustomHeader title="Location Monitoring" showBack={false} />

      <ScrollView
        style={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Search */}
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search locations..."
            placeholderTextColor={theme.colors.textTertiary}
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>

        {/* Zone Filter */}
        <View style={styles.filterContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.zoneScroll}
          >
            {zones.map((zone, idx) => (
              <TouchableOpacity
                key={idx}
                onPress={() => setSelectedZone(zone)}
                style={[
                  styles.zoneChip,
                  selectedZone === zone && styles.zoneChipActive
                ]}
              >
                <Text
                  style={[
                    styles.zoneChipText,
                    selectedZone === zone && styles.zoneChipTextActive
                  ]}
                >
                  {zone}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Results info */}
        <View style={styles.resultsInfo}>
          <Text style={styles.resultsText}>
            {filteredLocations.length} location{filteredLocations.length !== 1 ? 's' : ''} found
          </Text>
        </View>

        {/* Locations list */}
        <View style={styles.listContainer}>
          {filteredLocations.length > 0 ? (
            <FlatList
              data={filteredLocations}
              renderItem={renderLocationItem}
              keyExtractor={item => item.id}
              scrollEnabled={false}
              contentContainerStyle={styles.flatListContent}
            />
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No locations found</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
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
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchInput: {
    backgroundColor: theme.colors.surfacePrimary,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.sm,
  },
  filterContainer: {
    paddingVertical: 8,
  },
  zoneScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  zoneChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: theme.colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: theme.colors.border,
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
  resultsInfo: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  resultsText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  flatListContent: {
    gap: 10,
  },
  locationCard: {
    backgroundColor: theme.colors.surfacePrimary,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
    padding: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  locationInfo: {
    flex: 1,
    marginRight: 8,
  },
  locationName: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '600',
    marginBottom: 4,
  },
  locationZone: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.xs,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  statBox: {
    flex: 1,
    backgroundColor: theme.colors.background,
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  statBoxHighlight: {
    flex: 1,
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: theme.colors.success,
  },
  statLabel: {
    color: theme.colors.textTertiary,
    fontSize: theme.fonts.sizes.xs,
    marginBottom: 2,
  },
  statValue: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.lg,
    fontWeight: '700',
  },
  statValueHighlight: {
    color: theme.colors.success,
    fontSize: theme.fonts.sizes.lg,
    fontWeight: '700',
  },
  statValueSmall: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.xs,
    fontWeight: '500',
  },
  badgeContainer: {
    alignItems: 'flex-start',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    color: theme.colors.textTertiary,
    fontSize: theme.fonts.sizes.md,
  }
};

export default LocationsListScreen;
