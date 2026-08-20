import React from 'react';
import { View, StyleSheet, Alert, Text } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { SectionHeader, InfoRow } from '../components/Badge';
import { theme } from '../theme/colors';

export default function SettingsScreen({ navigation }) {
  const { state, signOut } = useAuth();
  // Roles are normalized lowercase (see AuthContext.js's normalizeRole) —
  // this used to compare against uppercase literals ('ADMIN'/'SUPER_ADMIN'),
  // so it never matched any real role and the admin-access card never showed.
  const role = state?.user?.role;
  const canManageAdmins = role === 'super_admin' || role === 'sub_admin';

  const handleLogout = async () => {
    try {
      Alert.alert(
        'Confirm Logout',
        'Are you sure you want to logout?',
        [
          { text: 'Cancel', onPress: () => {}, style: 'cancel' },
          {
            text: 'Logout',
            onPress: async () => {
              try {
                await signOut?.();
              } catch (e) {
                console.error('Logout error:', e);
              }
            },
            style: 'destructive',
          },
        ]
      );
    } catch (e) {
      console.warn('Alert error:', e);
    }
  };

  const handleClearCache = () => {
    try {
      Alert.alert('Cache Cleared', 'Local cache has been cleared');
    } catch (e) {
      console.warn('Alert error:', e);
    }
  };

  const handleAdminAccess = () => {
    navigation.navigate('AdminTabs', { screen: 'RoleManagementTab' });
  };

  return (
    <ScreenWrapper>
      {/* Admin Account */}
      <SectionHeader title="Admin Account" />
      <Card>
        <InfoRow label="Admin Name" value={state.user?.name || 'Unknown'} />
        <InfoRow label="Email" value={state.user?.email || 'unknown@cosmic.io'} copyable />
        <InfoRow label="Role" value={state.user?.role || 'N/A'} />
        <InfoRow label="Status" value="Active" />
      </Card>

      {/* Session Info */}
      <SectionHeader title="Session Information" />
      <Card>
        <InfoRow label="Login Time" value={new Date(state.user?.loginTime || Date.now()).toLocaleString()} />
        <InfoRow label="Session ID" value={state.user?.id ? state.user.id.substring(0, 8) + '...' : 'N/A'} copyable />
        <InfoRow label="Permissions" value={state.user?.permissions?.length || 0 + ' permissions'} />
      </Card>

      {/* App Settings */}
      <SectionHeader title="App Settings" />
      <Card>
        <Button
          title="Clear Local Cache"
          onPress={handleClearCache}
          variant="secondary"
          size="md"
          style={{ marginBottom: theme.spacing.md }}
        />
        <Button
          title="Check for Updates"
          onPress={() => {
            try {
              Alert.alert('Info', 'You are running the latest version');
            } catch (e) {
              console.warn('Alert error:', e);
            }
          }}
          variant="secondary"
          size="md"
          style={{ marginBottom: theme.spacing.md }}
        />
      </Card>

      {/* Identity & Access Management (Super/Sub admin only) */}
      {canManageAdmins && (
        <>
          <SectionHeader title="Security & Access" />
          <Card onPress={handleAdminAccess} pressable>
            <Text style={styles.itemTitle}>Admin Access Control</Text>
            <Text style={styles.itemSubtitle}>Appoint admins & manage domains</Text>
          </Card>
        </>
      )}

      {/* About */}
      <SectionHeader title="About" />
      <Card>
        <InfoRow label="App Name" value="COSMIC Admin" />
        <InfoRow label="Version" value="1.0.0" copyable />
        <InfoRow label="Built with" value="React Native + Expo" />
        <InfoRow label="Last Updated" value={new Date().toLocaleDateString()} />
      </Card>

      {/* Danger Zone */}
      <SectionHeader title="Account" subtitle="Danger Zone" />
      <Card error>
        <Button
          title="Logout"
          onPress={handleLogout}
          variant="danger"
          size="md"
        />
      </Card>

      {/* Footer */}
      <View style={styles.footer}>
        <Card>
          <InfoRow label="© 2025 COSMIC ATTIRE" value="" />
          <InfoRow label="Admin Application v1.0.0" value="" />
          <InfoRow label="Enterprise Edition" value="Professional" />
        </Card>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  footer: {
    marginTop: theme.spacing.xl,
    opacity: 0.6,
  },
  itemTitle: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '600',
    marginBottom: theme.spacing.xs,
  },
  itemSubtitle: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
  },
});
