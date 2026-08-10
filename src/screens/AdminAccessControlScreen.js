import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator, FlatList, Text, Alert, ScrollView } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { apiClient } from '../services/api';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { SectionHeader } from '../components/Badge';
import { theme } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';

export default function AdminAccessControlScreen({ navigation, route }) {
  const { state } = useAuth();
  const authUser = state?.user;
  const [subAdmins, setSubAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    initializeScreen();
  }, [authUser]);

  const initializeScreen = async () => {
    try {
      // Check authorization
      const isAdmin = authUser?.role === 'ADMIN' || authUser?.role === 'SUPER_ADMIN';
      
      if (!authUser) {
        // Auth not ready yet
        setLoading(false);
        return;
      }

      if (!isAdmin) {
        // Unauthorized
        setAuthorized(false);
        setLoading(false);
        Alert.alert('Access Denied', 'Only administrators can access this area');
        navigation.goBack();
        return;
      }

      // Authorized - load sub-admins
      setAuthorized(true);
      await loadSubAdmins();
    } catch (error) {
      console.error('Initialization error:', error);
      setLoading(false);
    }
  };

  const loadSubAdmins = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getSubAdmins();
      if (response?.status === 'success') {
        setSubAdmins(response.data || []);
      }
    } catch (error) {
      console.error('Failed to load sub-admins:', error);
      Alert.alert('Error', 'Failed to load sub-admins');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSubAdmin = () => {
    navigation.navigate('AddSubAdmin');
  };

  const handlePermissions = (subAdminId) => {
    navigation.navigate('PermissionDetail', { userId: subAdminId });
  };

  const renderSubAdminItem = ({ item }) => (
    <Card style={styles.adminCard}>
      <View style={styles.adminHeader}>
        <View style={styles.adminInfo}>
          <Text style={styles.adminName}>{item.name || item.full_name || 'Unknown'}</Text>
          <Text style={styles.adminEmail}>{item.email}</Text>
        </View>
        <View style={[styles.statusBadge, item.status === 'active' ? styles.statusActive : styles.statusDisabled]}>
          <Text style={styles.statusText}>{item.status === 'active' ? 'Active' : 'Disabled'}</Text>
        </View>
      </View>

      <View style={styles.adminActions}>
        <Button
          title="Manage Permissions"
          onPress={() => handlePermissions(item.id)}
          variant="primary"
          size="sm"
          style={styles.actionButton}
        />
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

  if (!authorized) {
    return (
      <ScreenWrapper>
        <Text style={styles.errorText}>Access Denied - Admin Only</Text>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper scrollable={false}>
      {/* Security Notice */}
      <Card warning style={{ marginBottom: theme.spacing.lg }}>
        <View style={styles.securityNotice}>
          <Ionicons name="shield-checkmark" size={20} color={theme.colors.warning} />
          <Text style={styles.securityText}>
            Identity & Access Management - Admin Only
          </Text>
        </View>
      </Card>

      {/* Add Sub-Admin Section */}
      <View style={styles.section}>
        <SectionHeader title="Add New Sub-Admin" />
        <Button
          title="+ Add Sub-Admin"
          onPress={handleAddSubAdmin}
          variant="success"
          style={{ marginBottom: theme.spacing.lg }}
        />
      </View>

      {/* Sub-Admin List Section */}
      <SectionHeader title={`Sub-Admins (${subAdmins.length})`} />

      {subAdmins.length === 0 ? (
        <Card>
          <Text style={styles.emptyText}>No sub-admins configured yet</Text>
        </Card>
      ) : (
        <FlatList
          data={subAdmins}
          renderItem={renderSubAdminItem}
          keyExtractor={item => item.id}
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
  errorText: {
    color: theme.colors.error,
    fontSize: theme.fonts.sizes.lg,
    textAlign: 'center',
    marginTop: theme.spacing.xl,
  },
  section: {
    marginBottom: theme.spacing.lg,
  },
  securityNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  securityText: {
    fontSize: theme.fonts.sizes.sm,
    color: theme.colors.textSecondary,
    fontWeight: '600',
    flex: 1,
  },
  adminCard: {
    marginBottom: theme.spacing.md,
  },
  adminHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  adminInfo: {
    flex: 1,
  },
  adminName: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '600',
    marginBottom: theme.spacing.xs,
  },
  adminEmail: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
  },
  statusBadge: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: 12,
    marginLeft: theme.spacing.md,
  },
  statusActive: {
    backgroundColor: `${theme.colors.success}20`,
  },
  statusDisabled: {
    backgroundColor: `${theme.colors.error}20`,
  },
  statusText: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.sm,
    fontWeight: '600',
  },
  adminActions: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  actionButton: {
    flex: 1,
  },
  emptyText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.md,
    textAlign: 'center',
    paddingVertical: theme.spacing.lg,
  },
});
