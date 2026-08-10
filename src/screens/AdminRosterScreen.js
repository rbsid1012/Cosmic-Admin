import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { SectionHeader, StatusBadge } from '../components/Badge';
import AvatarInitials from '../components/AvatarInitials';
import { theme } from '../theme/colors';
import { getAdmins } from '../services/adminData';

export default function AdminRosterScreen({ navigation }) {
  const [admins, setAdmins] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    const res = await getAdmins();
    setAdmins(res.data);
    setLoadError(res.error?.message || null);
    setLoading(false);
  }, []);

  useFocusEffect(React.useCallback(() => { load(); }, [load]));

  if (loading) {
    return (
      <ScreenWrapper>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      <SectionHeader title="Platform Admins" subtitle={`${admins.length} account${admins.length !== 1 ? 's' : ''} with access`} />

      {loadError && (
        <Card error style={{ marginBottom: theme.spacing.md }}>
          <Text style={styles.errorText}>Couldn't load live data: {loadError}</Text>
        </Card>
      )}

      {admins.map((admin) => (
        <Card
          key={admin.id}
          pressable
          onPress={() => navigation.navigate('AdminReport', { adminId: admin.userId, adminName: admin.name })}
          style={styles.row}
        >
          <AvatarInitials name={admin.name} imageUrl={admin.avatarUrl} size="lg" />
          <View style={styles.info}>
            <Text style={styles.name} numberOfLines={1}>{admin.name}</Text>
            <Text style={styles.email} numberOfLines={1}>{admin.email}</Text>
            <Text style={styles.meta}>{admin.actionCount} logged action{admin.actionCount !== 1 ? 's' : ''}</Text>
          </View>
          <StatusBadge status={admin.isActive ? 'active' : 'inactive'} size="sm" />
        </Card>
      ))}
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: theme.spacing.xxxl,
  },
  errorText: {
    color: theme.colors.error,
    fontSize: theme.fonts.sizes.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  info: {
    flex: 1,
    marginLeft: theme.spacing.md,
    marginRight: theme.spacing.sm,
  },
  name: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '700',
  },
  email: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.xs,
    marginTop: 2,
  },
  meta: {
    color: theme.colors.textTertiary,
    fontSize: theme.fonts.sizes.xs,
    marginTop: 2,
  },
});
