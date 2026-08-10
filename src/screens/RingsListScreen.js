import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { formatDistanceToNow, parseISO } from 'date-fns';
import { getAllRings } from '../services/adminData';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { TextField } from '../components/TextField';
import { StatusBadge } from '../components/Badge';
import AvatarInitials from '../components/AvatarInitials';
import { theme } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';

function StatChip({ label, value }) {
  return (
    <View style={styles.statChip}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export default function RingsListScreen({ navigation }) {
  const [rings, setRings] = useState([]);
  const [filteredRings, setFilteredRings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all'); // all, active, other

  useFocusEffect(
    React.useCallback(() => {
      loadRings();
    }, [])
  );

  const loadRings = async () => {
    try {
      setLoading(true);
      const response = await getAllRings();
      if (response.error) console.warn('Failed to load some ring data:', response.error);
      setRings(response.data);
      setFilteredRings(response.data);
    } catch (error) {
      console.error('Failed to load rings:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let filtered = rings;

    if (searchQuery) {
      filtered = filtered.filter(
        (ring) =>
          ring.printedId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          ring.ownerName?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (filter === 'active') {
      filtered = filtered.filter((ring) => ring.status === 'active');
    } else if (filter === 'other') {
      filtered = filtered.filter((ring) => ring.status !== 'active');
    }

    setFilteredRings(filtered);
  }, [searchQuery, filter, rings]);

  const activeCount = rings.filter((r) => r.status === 'active').length;

  const renderRingItem = ({ item }) => (
    <Card style={styles.ringCard} pressable onPress={() => navigation.navigate('RingDetails', { ringId: item.id, ring: item })}>
      <View style={styles.ringHeader}>
        <AvatarInitials name={item.ownerName} imageUrl={item.ownerAvatarUrl} size="md" />
        <View style={{ flex: 1, marginLeft: theme.spacing.md }}>
          <Text style={styles.ringSerial}>{item.printedId}</Text>
          <Text style={styles.ringUser} numberOfLines={1}>{item.ownerName}</Text>
          <Text style={styles.ringSync}>
            {item.lastSync ? `Synced ${formatDistanceToNow(parseISO(item.lastSync), { addSuffix: true })}` : 'Never synced'}
          </Text>
        </View>
        <View style={styles.statusContainer}>
          <StatusBadge status={item.status} size="sm" />
          <Ionicons name="chevron-forward" size={16} color={theme.colors.textTertiary} style={{ marginTop: theme.spacing.sm }} />
        </View>
      </View>
    </Card>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <ScreenWrapper scrollable={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Ring Management</Text>
        <Text style={styles.subtitle}>Monitor and control all COSMIC rings</Text>
      </View>

      <View style={styles.statsRow}>
        <StatChip label="Total Rings" value={rings.length} />
        <View style={styles.statDivider} />
        <StatChip label="Active" value={activeCount} />
        <View style={styles.statDivider} />
        <StatChip label="Other" value={rings.length - activeCount} />
      </View>

      <TextField
        placeholder="Search by serial number or user"
        value={searchQuery}
        onChangeText={setSearchQuery}
        style={{ marginBottom: theme.spacing.md }}
      />

      {/* Filter Buttons */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterContainer}
        contentContainerStyle={{ paddingBottom: theme.spacing.md }}
      >
        <TouchableOpacity
          style={[styles.filterButton, filter === 'all' && styles.filterButtonActive]}
          onPress={() => setFilter('all')}
        >
          <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
            All Rings
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'active' && styles.filterButtonActive]}
          onPress={() => setFilter('active')}
        >
          <Text style={[styles.filterText, filter === 'active' && styles.filterTextActive]}>
            Active
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'other' && styles.filterButtonActive]}
          onPress={() => setFilter('other')}
        >
          <Text style={[styles.filterText, filter === 'other' && styles.filterTextActive]}>
            Other
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <Text style={styles.resultCount}>
        {filteredRings.length} ring{filteredRings.length !== 1 ? 's' : ''} found
      </Text>

      {filteredRings.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="radio-outline" size={36} color={theme.colors.textTertiary} />
          <Text style={styles.emptyTitle}>No rings found</Text>
          <Text style={styles.emptySubtitle}>
            {searchQuery ? 'Try a different search term.' : 'No rings match this filter yet.'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredRings}
          renderItem={renderRingItem}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          contentContainerStyle={{ paddingBottom: theme.spacing.xl }}
        />
      )}
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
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
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surfaceSecondary,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingVertical: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  statChip: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: theme.colors.border,
  },
  statValue: {
    fontSize: theme.fonts.sizes.xl,
    fontWeight: '800',
    color: theme.colors.textPrimary,
    letterSpacing: -0.3,
  },
  statLabel: {
    fontSize: theme.fonts.sizes.xs,
    color: theme.colors.textTertiary,
    marginTop: 2,
  },
  filterContainer: {
    // Without a height cap, RN Web's default cross-axis stretch inflates
    // this horizontal ScrollView (and its button children) to fill the
    // parent column's remaining flex height instead of sizing to content.
    maxHeight: 44,
    marginBottom: theme.spacing.md,
  },
  filterButton: {
    height: 40,
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surfaceSecondary,
    marginRight: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  filterButtonActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  filterText: {
    fontSize: theme.fonts.sizes.sm,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  resultCount: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
    marginBottom: theme.spacing.md,
  },
  ringCard: {
    marginBottom: theme.spacing.md,
  },
  ringHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  ringSerial: {
    fontSize: theme.fonts.sizes.md,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xs,
  },
  ringUser: {
    fontSize: theme.fonts.sizes.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  ringSync: {
    fontSize: theme.fonts.sizes.xs,
    color: theme.colors.textTertiary,
  },
  statusContainer: {
    alignItems: 'flex-end',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xxxl,
  },
  emptyTitle: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '700',
    marginTop: theme.spacing.md,
  },
  emptySubtitle: {
    color: theme.colors.textTertiary,
    fontSize: theme.fonts.sizes.sm,
    marginTop: theme.spacing.xs,
    textAlign: 'center',
  },
});
