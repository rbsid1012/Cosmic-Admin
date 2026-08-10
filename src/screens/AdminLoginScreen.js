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
      // Alert.alert is a silent no-op on web (React Native Web has no
      // native alert polyfill by default) — an inline banner is the only
      // way a failed login is actually visible on every platform this
      // app runs on, so that's the real error surface; the Alert stays
      // as a secondary native-only affordance.
      const message = error?.message || 'Invalid credentials';
      setErrors({ general: message });
      Alert.alert('Login Failed', message);
    } finally {
      setLoading(false);
    }
  };

  const isBusy = loading;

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
              <Image source={require('../../assets/images/logo.jpg')} style={styles.logoImage} resizeMode="cover" />
            </View>
            <Text style={styles.title}>COSMIC ADMIN</Text>
            <Text style={styles.subtitle}>IoT Smart Ring Management</Text>
          </View>

          {/* Access note */}
          <View style={styles.demoBox}>
            <Text style={styles.demoTitle}>Admin access</Text>
            <Text style={styles.demoText}>
              Sign in with an account a super admin has added. New admins are
              added from Supabase, not self-registration.
            </Text>
          </View>

          {errors.general ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorIcon}>⚠</Text>
              <Text style={styles.errorText}>{errors.general}</Text>
            </View>
          ) : null}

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
              disabled={isBusy}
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
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 14,
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  title: {
    fontSize: theme.fonts.sizes.xxxl,
    fontWeight: '900',
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.sm,
    letterSpacing: 1.5,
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
    lineHeight: 19,
  },
  errorBox: {
    backgroundColor: theme.colors.errorLight,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.error,
  },
  errorIcon: {
    fontSize: 20,
    marginRight: theme.spacing.md,
  },
  errorText: {
    color: theme.colors.error,
    fontSize: theme.fonts.sizes.sm,
    flex: 1,
    lineHeight: 18,
    fontWeight: '600',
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
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.warning,
  },
  warningIcon: {
    fontSize: 24,
    marginRight: theme.spacing.md,
  },
  warningText: {
    color: theme.colors.warning,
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
