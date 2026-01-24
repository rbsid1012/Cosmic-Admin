import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator, FlatList, Text, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { apiClient } from '../services/api';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { LogListItem } from '../components/ListItems';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { theme } from '../theme/colors';

export default function CustomerLogsScreen({ route, navigation }) {
  const { userId } = route.params;
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [customerName, setCustomerName] = useState('');

  useFocusEffect(
    React.useCallback(() => {
      loadCustomerLogs();
    }, [userId])
  );

  const loadCustomerLogs = async () => {
    try {
      if (!userId) {
        Alert.alert('Error', 'Customer ID not provided');
        navigation.goBack();
        return;
      }

      setLoading(true);

      // Load all logs first
      const logsResponse = await apiClient.getAuditLogs();
      const allLogs = logsResponse.data || [];

      // Filter logs for this specific customer
      const customerLogs = allLogs.filter(log => 
        log.userId === userId || log.user_id === userId
      );

      setLogs(customerLogs);

      // Try to get customer name
      try {
        const usersResponse = await apiClient.getAllUsers();
        const users = usersResponse.data || [];
        const customer = users.find(u => u.id === userId);
        if (customer) {
          setCustomerName(customer.name || customer.full_name || 'Unknown');
        }
      } catch (error) {
        console.warn('Could not load customer details');
      }
    } catch (error) {
      console.error('Failed to load customer logs:', error);
      Alert.alert('Error', 'Failed to load customer logs');
    } finally {
      setLoading(false);
    }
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
      {/* Customer Info Header */}
      <Card style={{ marginBottom: theme.spacing.lg }}>
        <Text style={styles.customerName}>
          {customerName ? `Activity Logs - ${customerName}` : 'Customer Activity Logs'}
        </Text>
        <Text style={styles.logCount}>
          {logs.length} log{logs.length !== 1 ? 's' : ''} found
        </Text>
      </Card>

      {/* Logs List or Empty State */}
      {logs.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No activity logs available for this customer</Text>
          <Button
            title="Refresh"
            onPress={loadCustomerLogs}
            variant="secondary"
            size="sm"
            style={{ marginTop: theme.spacing.lg }}
          />
        </View>
      ) : (
        <View style={styles.listContainer}>
          <View style={styles.header}>
            <Button
              title="Refresh"
              onPress={loadCustomerLogs}
              variant="secondary"
              size="sm"
            />
          </View>

          <FlatList
            data={logs}
            renderItem={({ item }) => <LogListItem log={item} />}
            keyExtractor={item => item.id}
            scrollEnabled={false}
            contentContainerStyle={{ paddingBottom: theme.spacing.xl }}
          />
        </View>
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: theme.spacing.xl,
  },
  emptyText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.md,
    textAlign: 'center',
  },
  customerName: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.lg,
    fontWeight: '600',
    marginBottom: theme.spacing.sm,
  },
  logCount: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
  },
  listContainer: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: theme.spacing.lg,
  },
});
