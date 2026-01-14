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
import { apiClient } from '../services/api';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { TextField } from '../components/TextField';
import { Badge } from '../components/Badge';
import { theme } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';

export default function RingsListScreen({ navigation }) {
  const [rings, setRings] = useState([]);
  const [filteredRings, setFilteredRings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all'); // all, active, blocked, stolen

  useFocusEffect(
    React.useCallback(() => {
      loadRings();
    }, [])
  );

  const loadRings = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getAllRings();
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

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (ring) =>
          ring.serialNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
          ring.userName.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply status filter
    if (filter !== 'all') {
      filtered = filtered.filter((ring) => {
        switch (filter) {
          case 'active':
            return ring.status === 'active';
          case 'blocked':
            return ring.status === 'temporarily_blocked';
          case 'stolen':
            return ring.status === 'permanently_blocked' || ring.status === 'stolen';
          default:
            return true;
        }
      });
    }

    setFilteredRings(filtered);
  }, [searchQuery, filter, rings]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return theme.colors.success;
      case 'temporarily_blocked':
        return theme.colors.warning;
      case 'permanently_blocked':
      case 'stolen':
        return theme.colors.error;
      default:
        return theme.colors.textSecondary;
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'active':
        return 'Active';
      case 'temporarily_blocked':
        return 'Temp Blocked';
      case 'permanently_blocked':
        return 'Perm Blocked';
      case 'stolen':
        return 'Stolen';
      default:
        return status;
    }
  };

  const renderRingItem = ({ item }) => (
    <TouchableOpacity
      onPress={() => navigation.navigate('RingDetails', { ringId: item.id, ring: item })}
    >
      <Card style={styles.ringCard}>
        <View style={styles.ringHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.ringSerial}>{item.serialNumber}</Text>
            <Text style={styles.ringUser}>{item.userName}</Text>
            <Text style={styles.ringModel}>{item.model}</Text>
          </View>
          <View style={styles.statusContainer}>
            <Badge
              text={getStatusLabel(item.status)}
              color={getStatusColor(item.status)}
            />
            {item.blockedBy && (
              <Text style={styles.blockedBy}>By: {item.blockedBy}</Text>
            )}
          </View>
        </View>
      </Card>
    </TouchableOpacity>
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
          style={[styles.filterButton, filter === 'blocked' && styles.filterButtonActive]}
          onPress={() => setFilter('blocked')}
        >
          <Text style={[styles.filterText, filter === 'blocked' && styles.filterTextActive]}>
            Blocked
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'stolen' && styles.filterButtonActive]}
          onPress={() => setFilter('stolen')}
        >
          <Text style={[styles.filterText, filter === 'stolen' && styles.filterTextActive]}>
            Stolen/Perm
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <Text style={styles.resultCount}>
        {filteredRings.length} ring{filteredRings.length !== 1 ? 's' : ''} found
      </Text>

      <FlatList
        data={filteredRings}
        renderItem={renderRingItem}
        keyExtractor={(item) => item.id}
        scrollEnabled={false}
        contentContainerStyle={{ paddingBottom: theme.spacing.xl }}
      />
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
  filterContainer: {
    marginBottom: theme.spacing.md,
  },
  filterButton: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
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
  ringModel: {
    fontSize: theme.fonts.sizes.xs,
    color: theme.colors.textTertiary,
  },
  statusContainer: {
    alignItems: 'flex-end',
  },
  blockedBy: {
    fontSize: theme.fonts.sizes.xs,
    color: theme.colors.textTertiary,
    marginTop: theme.spacing.xs,
  },
});
