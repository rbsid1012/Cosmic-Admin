import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator, Alert, ScrollView, Text, Switch } from 'react-native';
import { apiClient } from '../services/api';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { SectionHeader } from '../components/Badge';
import { theme } from '../theme/colors';

export default function PermissionDetailScreen({ route, navigation }) {
  const { userId } = route.params;
  const [permissions, setPermissions] = useState(null);
  const [subAdminInfo, setSubAdminInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changed, setChanged] = useState(false);

  useEffect(() => {
    loadPermissions();
  }, [userId]);

  const loadPermissions = async () => {
    try {
      if (!userId) {
        Alert.alert('Error', 'User ID not provided');
        navigation.goBack();
        return;
      }

      setLoading(true);
      const response = await apiClient.getAdminPermissions(userId);

      if (response.status === 'success') {
        setPermissions(response.data.permissions || {});
        setSubAdminInfo(response.data.user);
      } else {
        Alert.alert('Error', response.message || 'Failed to load permissions');
      }
    } catch (error) {
      console.error('Error loading permissions:', error);
      Alert.alert('Error', 'Failed to load permissions');
    } finally {
      setLoading(false);
    }
  };

  const handlePermissionToggle = (permissionKey) => {
    setPermissions(prev => ({
      ...prev,
      [permissionKey]: !prev[permissionKey],
    }));
    setChanged(true);
  };

  const handleSavePermissions = async () => {
    try {
      setSaving(true);
      const response = await apiClient.updateAdminPermissions(userId, permissions);

      if (response.status === 'success') {
        Alert.alert('Success', 'Permissions updated successfully');
        setChanged(false);
      } else {
        Alert.alert('Error', response.message || 'Failed to update permissions');
      }
    } catch (error) {
      console.error('Error saving permissions:', error);
      Alert.alert('Error', 'Failed to save permissions');
    } finally {
      setSaving(false);
    }
  };

  const renderPermissionRow = (key, label) => (
    <View key={key} style={styles.permissionRow}>
      <Text style={styles.permissionLabel}>{label}</Text>
      <Switch
        value={permissions?.[key] || false}
        onValueChange={() => handlePermissionToggle(key)}
        trackColor={{ false: theme.colors.surfaceSecondary, true: theme.colors.primary }}
        thumbColor={permissions?.[key] ? theme.colors.success : theme.colors.textSecondary}
      />
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (!permissions) {
    return (
      <ScreenWrapper>
        <Text style={styles.errorText}>Permissions not found</Text>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper scrollable={false}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Sub-Admin Info */}
        {subAdminInfo && (
          <Card style={{ marginBottom: theme.spacing.lg }}>
            <Text style={styles.adminName}>{subAdminInfo.name || subAdminInfo.full_name || 'Unknown'}</Text>
            <Text style={styles.adminEmail}>{subAdminInfo.email}</Text>
          </Card>
        )}

        {/* Permissions Section */}
        <SectionHeader title="Manage Permissions" />

        <Card>
          {renderPermissionRow('can_view_users', 'View Users')}
          {renderPermissionRow('can_view_logs', 'View Activity Logs')}
          {renderPermissionRow('can_manage_rings', 'Manage Rings')}
          {renderPermissionRow('can_block_ring', 'Block Rings')}
          {renderPermissionRow('can_unblock_ring', 'Unblock Rings')}
          {renderPermissionRow('can_view_payments', 'View Payments')}
        </Card>

        {/* Actions */}
        <View style={styles.actions}>
          {changed && (
            <Button
              title="Save Changes"
              onPress={handleSavePermissions}
              variant="success"
              loading={saving}
              style={{ marginBottom: theme.spacing.md }}
            />
          )}

          <Button
            title="Back"
            onPress={() => {
              if (changed) {
                Alert.alert('Unsaved Changes', 'You have unsaved changes. Discard them?', [
                  { text: 'Keep Editing', onPress: () => {} },
                  { text: 'Discard', onPress: () => navigation.goBack() },
                ]);
              } else {
                navigation.goBack();
              }
            }}
            variant="secondary"
            disabled={saving}
          />
        </View>
      </ScrollView>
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
  adminName: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.lg,
    fontWeight: '600',
    marginBottom: theme.spacing.sm,
  },
  adminEmail: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
  },
  permissionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  permissionLabel: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '500',
    flex: 1,
  },
  actions: {
    marginVertical: theme.spacing.lg,
  },
});
