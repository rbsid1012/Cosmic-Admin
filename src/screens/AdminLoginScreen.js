import React, { useState } from 'react';
import { View, StyleSheet, Text, Image, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { TextField } from '../components/TextField';
import { Button } from '../components/Button';
import { theme } from '../theme/colors';

export default function AdminLoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const { signIn } = useAuth();

  const handleLogin = async () => {
    setErrors({});

    if (!email.trim()) {
      setErrors({ email: 'Email is required' });
      return;
    }

    if (!password) {
      setErrors({ password: 'Password is required' });
      return;
    }

    setLoading(true);
    try {
      await signIn(email, password);
    } catch (error) {
      Alert.alert('Login Failed', error.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <ScreenWrapper scrollable={false} style={styles.wrapper}>
        <View style={styles.container}>
          {/* Logo / Header */}
          <View style={styles.header}>
            <View style={styles.logoBox}>
              <Text style={styles.logoText}>⊙</Text>
            </View>
            <Text style={styles.title}>COSMIC Admin</Text>
            <Text style={styles.subtitle}>IoT Smart Ring Management</Text>
          </View>

          {/* Demo Credentials */}
          <View style={styles.demoBox}>
            <Text style={styles.demoTitle}>Demo Credentials</Text>
            <Text style={styles.demoText}>Email: admin@cosmicattire.com</Text>
            <Text style={styles.demoText}>Password: AdminPass@2025</Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <TextField
              label="Admin Email"
              value={email}
              onChangeText={setEmail}
              placeholder="admin@cosmicattire.com"
              keyboardType="email-address"
              error={errors.email}
              editable={!loading}
            />

            <TextField
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Enter admin password"
              secureTextEntry
              error={errors.password}
              editable={!loading}
            />

            <Button
              title={loading ? 'Logging in...' : 'Sign In as Admin'}
              onPress={handleLogin}
              loading={loading}
              disabled={loading}
              size="lg"
              style={styles.loginButton}
            />
          </View>

          {/* Warning */}
          <View style={styles.warningBox}>
            <Text style={styles.warningIcon}>⚠</Text>
            <Text style={styles.warningText}>
              This is an admin-only application. User app credentials will not work.
            </Text>
          </View>

          {/* Footer */}
          <Text style={styles.footer}>COSMIC ATTIRE v1.0.0</Text>
        </View>
      </ScreenWrapper>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    justifyContent: 'center',
  },
  container: {
    paddingHorizontal: theme.spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing.xxxl,
  },
  logoBox: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
    ...theme.shadows.lg,
  },
  logoText: {
    fontSize: 40,
    color: '#fff',
  },
  title: {
    fontSize: theme.fonts.sizes.xxxl,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.sm,
  },
  subtitle: {
    fontSize: theme.fonts.sizes.md,
    color: theme.colors.textSecondary,
  },
  demoBox: {
    backgroundColor: theme.colors.surfaceSecondary,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.info,
  },
  demoTitle: {
    color: theme.colors.info,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '600',
    marginBottom: theme.spacing.sm,
  },
  demoText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
    marginBottom: theme.spacing.xs,
    fontFamily: 'Courier New',
  },
  form: {
    marginBottom: theme.spacing.xl,
  },
  loginButton: {
    marginTop: theme.spacing.lg,
  },
  warningBox: {
    backgroundColor: theme.colors.warningLight,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
  },
  warningIcon: {
    fontSize: 24,
    marginRight: theme.spacing.md,
  },
  warningText: {
    color: '#78350f',
    fontSize: theme.fonts.sizes.sm,
    flex: 1,
    lineHeight: 18,
    fontWeight: '500',
  },
  footer: {
    textAlign: 'center',
    color: theme.colors.textTertiary,
    fontSize: theme.fonts.sizes.sm,
  },
});
