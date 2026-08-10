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
import { Button } from '../components/Button';
import AvatarInitials from '../components/AvatarInitials';
import { theme } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';

export default function PaymentsManagementScreen({ navigation }) {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all'); // all, enabled, disabled

  useFocusEffect(
    React.useCallback(() => {
      loadUsers();
    }, [])
  );

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getAllUsers();
      setUsers(response.data);
      setFilteredUsers(response.data);
    } catch (error) {
      console.error('Failed to load users:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let filtered = users;

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (user) =>
          user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          user.email.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply payment status filter
    if (filter !== 'all') {
      filtered = filtered.filter((user) => {
        if (filter === 'enabled') {
          return user.wallet.status === 'enabled';
        } else if (filter === 'disabled') {
          return user.wallet.status === 'disabled';
        }
        return true;
      });
    }

    setFilteredUsers(filtered);
  }, [searchQuery, filter, users]);

  const renderUserPayment = ({ item }) => (
    <Card style={styles.userCard}>
      <View style={styles.userHeader}>
        <AvatarInitials name={item.name} size="md" />
        <View style={{ flex: 1, marginLeft: theme.spacing.md }}>
          <Text style={styles.userName}>{item.name}</Text>
          <Text style={styles.userEmail}>{item.email}</Text>
          <View style={styles.walletInfo}>
            <Text style={styles.walletLabel}>Balance:</Text>
            <Text style={styles.walletBalance}>${item.wallet.balance.toFixed(2)}</Text>
          </View>
          <View style={styles.walletInfo}>
            <Text style={styles.walletLabel}>Transactions:</Text>
            <Text style={styles.walletText}>{item.wallet.transactions}</Text>
          </View>
        </View>
        <View style={styles.statusContainer}>
          <Badge
            text={item.wallet.status === 'enabled' ? 'Payments On' : 'Payments Off'}
            color={
              item.wallet.status === 'enabled' ? theme.colors.success : theme.colors.error
            }
          />
        </View>
      </View>

      <View style={styles.limitsContainer}>
        <View style={styles.limitItem}>
          <Text style={styles.limitLabel}>Daily Limit</Text>
          <Text style={styles.limitValue}>${item.wallet.dailyLimit}</Text>
        </View>
        <View style={styles.limitItem}>
          <Text style={styles.limitLabel}>Monthly Limit</Text>
          <Text style={styles.limitValue}>${item.wallet.monthlyLimit}</Text>
        </View>
      </View>

      <View style={styles.actionsRow}>
        {item.wallet.status === 'enabled' ? (
          <Button
            title="Disable Payments"
            onPress={() => handleDisablePayments(item)}
            variant="danger"
            size="sm"
            style={{ flex: 1 }}
          />
        ) : (
          <Button
            title="Enable Payments"
            onPress={() => handleEnablePayments(item)}
            variant="success"
            size="sm"
            style={{ flex: 1 }}
          />
        )}
        <Button
          title="View Details"
          onPress={() => navigation.navigate('UserDetails', { userId: item.id, user: item })}
          variant="secondary"
          size="sm"
          style={{ flex: 1, marginLeft: theme.spacing.sm }}
        />
      </View>
    </Card>
  );

  const handleDisablePayments = (user) => {
    // This will be connected to the security service
    console.log('Disable payments for:', user.name);
    // TODO: Show password + OTP dialog
  };

  const handleEnablePayments = (user) => {
    // This will be connected to the security service
    console.log('Enable payments for:', user.name);
    // TODO: Show password + OTP dialog
  };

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
        <Text style={styles.title}>Payments Management</Text>
        <Text style={styles.subtitle}>Control user payment capabilities</Text>
      </View>

      <Card warning style={styles.warningCard}>
        <View style={styles.warningContent}>
          <Ionicons name="shield-checkmark" size={20} color={theme.colors.warning} />
          <Text style={styles.warningText}>
            Requires admin authentication + OTP
          </Text>
        </View>
      </Card>

      <TextField
        placeholder="Search by name or email"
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
            All Users
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'enabled' && styles.filterButtonActive]}
          onPress={() => setFilter('enabled')}
        >
          <Text style={[styles.filterText, filter === 'enabled' && styles.filterTextActive]}>
            Payments On
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'disabled' && styles.filterButtonActive]}
          onPress={() => setFilter('disabled')}
        >
          <Text style={[styles.filterText, filter === 'disabled' && styles.filterTextActive]}>
            Payments Off
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <Text style={styles.resultCount}>
        {filteredUsers.length} user{filteredUsers.length !== 1 ? 's' : ''} found
      </Text>

      <FlatList
        data={filteredUsers}
        renderItem={renderUserPayment}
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
  warningCard: {
    marginBottom: theme.spacing.md,
  },
  warningContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  warningText: {
    fontSize: theme.fonts.sizes.sm,
    color: theme.colors.textSecondary,
    fontWeight: '600',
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
  userCard: {
    marginBottom: theme.spacing.md,
  },
  userHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
  },
  userName: {
    fontSize: theme.fonts.sizes.md,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xs,
  },
  userEmail: {
    fontSize: theme.fonts.sizes.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.sm,
  },
  statusContainer: {
    alignItems: 'flex-end',
  },
  walletInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  walletLabel: {
    fontSize: theme.fonts.sizes.sm,
    color: theme.colors.textSecondary,
    marginRight: theme.spacing.sm,
  },
  walletBalance: {
    fontSize: theme.fonts.sizes.md,
    fontWeight: '700',
    color: theme.colors.success,
  },
  walletText: {
    fontSize: theme.fonts.sizes.sm,
    color: theme.colors.textPrimary,
    fontWeight: '600',
  },
  limitsContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surfaceSecondary,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    gap: theme.spacing.lg,
  },
  limitItem: {
    flex: 1,
  },
  limitLabel: {
    fontSize: theme.fonts.sizes.xs,
    color: theme.colors.textTertiary,
    marginBottom: theme.spacing.xs,
  },
  limitValue: {
    fontSize: theme.fonts.sizes.md,
    fontWeight: '700',
    color: theme.colors.textPrimary,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
});
