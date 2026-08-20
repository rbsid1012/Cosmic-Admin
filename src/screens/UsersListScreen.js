import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator, FlatList, Text } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { getAllUsers } from '../services/adminData';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { UserListItem } from '../components/ListItems';
import { TextField } from '../components/TextField';
import { Card } from '../components/Card';
import { theme } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';


export default function UsersListScreen({ navigation }) {
  const { state } = useAuth();
  const authUser = state?.user;
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showWelcomeAdmin, setShowWelcomeAdmin] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      loadUsers();
    }, [])
  );

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await getAllUsers();
      if (response.error) console.warn('Failed to load some user data:', response.error);
      setUsers(response.data);
      setFilteredUsers(response.data);
    } catch (error) {
      console.error('Failed to load users:', error);
    } finally {
      setLoading(false);
    }
  };

  // Keep Welcome Admin visibility in sync with auth state
  useEffect(() => {
    const allowed = authUser && (authUser.role === 'super_admin' || authUser.role === 'sub_admin');
    setShowWelcomeAdmin(Boolean(allowed));
  }, [authUser]);

  useEffect(() => {
    const filtered = users.filter(user =>
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredUsers(filtered);
  }, [searchQuery, users]);

  const handleUserPress = (user) => {
    navigation.navigate('UserDetails', { userId: user.id });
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
      <TextField
        placeholder="Search by name or email"
        value={searchQuery}
        onChangeText={setSearchQuery}
        style={{ marginBottom: theme.spacing.lg }}
      />

      {/* Welcome Admin Header (static, non-clickable) for ADMIN/SUPER_ADMIN */}
      {showWelcomeAdmin && (
        <Card style={{ marginBottom: theme.spacing.md, backgroundColor: theme.colors.primary }}>
          <View style={styles.welcomeAdminContainer}>
            <View style={styles.welcomeAdminIcon}>
              <Ionicons name="shield" size={24} color={theme.colors.background} />
            </View>
            <View style={styles.welcomeAdminContent}>
              <Text style={styles.welcomeAdminTitle}>Welcome Admin</Text>
              <Text style={styles.welcomeAdminSubtitle}>Identity & Access Management</Text>
            </View>
          </View>
        </Card>
      )}

      <Text style={styles.resultCount}>
        {filteredUsers.length} user{filteredUsers.length !== 1 ? 's' : ''} found
      </Text>

      <FlatList
        data={filteredUsers}
        renderItem={({ item }) => (
          <UserListItem user={item} onPress={() => handleUserPress(item)} />
        )}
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
  resultCount: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
    marginBottom: theme.spacing.lg,
  },
  welcomeAdminContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  welcomeAdminIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  welcomeAdminContent: {
    flex: 1,
  },
  welcomeAdminTitle: {
    color: theme.colors.background,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '600',
    marginBottom: 4,
  },
  welcomeAdminSubtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: theme.fonts.sizes.sm,
  },
});
