import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator, FlatList, Text } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { apiClient } from '../services/api';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { LogListItem } from '../components/ListItems';
import { Button } from '../components/Button';
import { theme } from '../theme/colors';

export default function AdminLogsScreen() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    React.useCallback(() => {
      loadLogs();
    }, [])
  );

  const loadLogs = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getAuditLogs();
      setLogs(response.data);
    } catch (error) {
      console.error('Failed to load audit logs:', error);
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
      <View style={styles.header}>
        <Text style={styles.logCount}>
          {logs.length} audit log{logs.length !== 1 ? 's' : ''} available
        </Text>
        <Button
          title="Refresh"
          onPress={loadLogs}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  logCount: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
  },
});
