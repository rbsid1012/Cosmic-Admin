import React, { useState } from 'react';
import { View, StyleSheet, ActivityIndicator, Alert, ScrollView, Text } from 'react-native';
import { apiClient } from '../services/api';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { TextField } from '../components/TextField';
import { SectionHeader } from '../components/Badge';
import { theme } from '../theme/colors';

export default function AddSubAdminScreen({ navigation }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};

    if (!fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }

    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!isValidEmail(email)) {
      newErrors.email = 'Please enter a valid email';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);

      const response = await apiClient.createSubAdmin({
        full_name: fullName.trim(),
        email: email.trim(),
        role: 'SUB_ADMIN',
      });

      if (response.status === 'success') {
        Alert.alert(
          'Success',
          'Sub-admin created successfully. Temporary password has been sent to the email address.',
          [
            {
              text: 'OK',
              onPress: () => navigation.goBack(),
            },
          ]
        );
      } else {
        Alert.alert('Error', response.message || 'Failed to create sub-admin');
      }
    } catch (error) {
      console.error('Error creating sub-admin:', error);
      Alert.alert('Error', 'Failed to create sub-admin. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenWrapper>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <SectionHeader title="Create New Sub-Admin" />

        {/* Info Card */}
        <Card style={{ marginBottom: theme.spacing.lg }}>
          <Text style={styles.infoText}>
            Enter the details below to create a new sub-admin account. A temporary password will be sent to the email address.
          </Text>
        </Card>

        {/* Form */}
        <Card>
          <TextField
            label="Full Name"
            placeholder="Enter full name"
            value={fullName}
            onChangeText={setFullName}
            error={errors.fullName}
            style={{ marginBottom: theme.spacing.lg }}
          />

          <TextField
            label="Email Address"
            placeholder="Enter email address"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            error={errors.email}
            style={{ marginBottom: theme.spacing.lg }}
          />

          <Text style={styles.roleLabel}>Role</Text>
          <View style={styles.roleValue}>
            <Text style={styles.roleText}>Sub-Admin</Text>
          </View>
        </Card>

        {/* Actions */}
        <View style={styles.actions}>
          <Button
            title="Create Sub-Admin"
            onPress={handleSubmit}
            variant="success"
            loading={loading}
            style={{ marginBottom: theme.spacing.md }}
          />

          <Button
            title="Cancel"
            onPress={() => navigation.goBack()}
            variant="secondary"
            disabled={loading}
          />
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  infoText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
    lineHeight: 20,
  },
  roleLabel: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
    fontWeight: '500',
    marginBottom: theme.spacing.sm,
  },
  roleValue: {
    backgroundColor: theme.colors.surfaceSecondary,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    borderRadius: 8,
    marginBottom: theme.spacing.lg,
  },
  roleText: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
  },
  actions: {
    marginVertical: theme.spacing.lg,
  },
});
