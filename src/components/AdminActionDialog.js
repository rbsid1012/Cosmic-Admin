import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  Modal,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Card } from './Card';
import { TextField } from './TextField';
import { Button } from './Button';
import { theme } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { adminSecurityService } from '../services/adminSecurity';
import { useAuth } from '../context/AuthContext';

export const AdminActionDialog = ({
  visible,
  onClose,
  actionType,
  actionData,
  onSuccess,
}) => {
  const { state } = useAuth();
  const [step, setStep] = useState(1); // 1: Confirm, 2: Password, 3: OTP
  const [password, setPassword] = useState('');
  const [otp, setOTP] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  const actionTitle = adminSecurityService.getActionDisplayName(actionType);
  const adminEmail = state.user?.email || '';

  const handleClose = () => {
    setStep(1);
    setPassword('');
    setOTP('');
    setError('');
    setOtpSent(false);
    onClose();
  };

  const handleConfirm = async () => {
    setError('');
    setStep(2);
  };

  const handlePasswordSubmit = async () => {
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Verify password
      const passwordValid = await adminSecurityService.verifyPassword(password);
      if (!passwordValid) {
        setError('Invalid admin password');
        setLoading(false);
        return;
      }

      // Request OTP
      const otpResult = await adminSecurityService.requestOTP(adminEmail, actionType);
      if (!otpResult.success) {
        setError(otpResult.message);
        setLoading(false);
        return;
      }

      // Show mock OTP in console for demo
      console.log(`[DEMO] OTP sent to ${adminEmail}`);
      
      setOtpSent(true);
      setStep(3);
      setLoading(false);
    } catch (err) {
      setError('Authentication failed. Please try again.');
      setLoading(false);
    }
  };

  const handleOTPSubmit = async () => {
    if (!otp || otp.length !== 6) {
      setError('Please enter a 6-digit OTP code');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Execute secure action
      const result = await adminSecurityService.executeSecureAction({
        actionType,
        adminEmail,
        password,
        otp,
        actionData,
      });

      setLoading(false);

      if (result.success) {
        Alert.alert(
          'Success',
          result.message,
          [
            {
              text: 'OK',
              onPress: () => {
                handleClose();
                if (onSuccess) {
                  onSuccess(result.data);
                }
              },
            },
          ]
        );
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('Action failed. Please try again.');
      setLoading(false);
    }
  };

  const renderStep1 = () => (
    <>
      <View style={styles.iconContainer}>
        <Ionicons name="warning" size={64} color={theme.colors.warning} />
      </View>
      <Text style={styles.title}>{actionTitle}</Text>
      <Text style={styles.description}>
        This is a critical admin action. You will be required to:
      </Text>
      <View style={styles.requirementsList}>
        <View style={styles.requirementItem}>
          <Ionicons name="key" size={20} color={theme.colors.primary} />
          <Text style={styles.requirementText}>Re-enter your admin password</Text>
        </View>
        <View style={styles.requirementItem}>
          <Ionicons name="mail" size={20} color={theme.colors.primary} />
          <Text style={styles.requirementText}>Verify OTP sent to {adminEmail}</Text>
        </View>
      </View>
      <View style={styles.actionInfo}>
        <Text style={styles.actionInfoLabel}>Target:</Text>
        <Text style={styles.actionInfoValue}>
          {actionData.userName || actionData.ringSerial || 'Unknown'}
        </Text>
      </View>
      <View style={styles.buttonRow}>
        <Button
          title="Cancel"
          onPress={handleClose}
          variant="secondary"
          style={{ flex: 1, marginRight: theme.spacing.sm }}
        />
        <Button
          title="Proceed"
          onPress={handleConfirm}
          variant="primary"
          style={{ flex: 1 }}
        />
      </View>
    </>
  );

  const renderStep2 = () => (
    <>
      <View style={styles.stepIndicator}>
        <Text style={styles.stepText}>Step 1 of 2: Password Verification</Text>
      </View>
      <Text style={styles.title}>Enter Admin Password</Text>
      <Text style={styles.description}>
        Verify your identity to continue with this action.
      </Text>
      <TextField
        placeholder="Admin Password"
        value={password}
        onChangeText={(text) => {
          setPassword(text);
          setError('');
        }}
        secureTextEntry
        autoFocus
        style={styles.input}
      />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      <View style={styles.buttonRow}>
        <Button
          title="Back"
          onPress={() => setStep(1)}
          variant="secondary"
          style={{ flex: 1, marginRight: theme.spacing.sm }}
          disabled={loading}
        />
        <Button
          title={loading ? 'Verifying...' : 'Next'}
          onPress={handlePasswordSubmit}
          variant="primary"
          style={{ flex: 1 }}
          disabled={loading}
        />
      </View>
    </>
  );

  const renderStep3 = () => (
    <>
      <View style={styles.stepIndicator}>
        <Text style={styles.stepText}>Step 2 of 2: OTP Verification</Text>
      </View>
      <View style={styles.otpSentContainer}>
        <Ionicons name="checkmark-circle" size={48} color={theme.colors.success} />
        <Text style={styles.otpSentText}>OTP sent to {adminEmail}</Text>
      </View>
      <Text style={styles.title}>Enter OTP Code</Text>
      <Text style={styles.description}>
        Enter the 6-digit code sent to your registered email.
      </Text>
      <TextField
        placeholder="6-Digit OTP"
        value={otp}
        onChangeText={(text) => {
          setOTP(text.replace(/[^0-9]/g, '').slice(0, 6));
          setError('');
        }}
        keyboardType="number-pad"
        maxLength={6}
        autoFocus
        style={styles.otpInput}
      />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      <TouchableOpacity
        onPress={handlePasswordSubmit}
        disabled={loading}
        style={styles.resendButton}
      >
        <Text style={styles.resendText}>Resend OTP</Text>
      </TouchableOpacity>
      <View style={styles.buttonRow}>
        <Button
          title="Back"
          onPress={() => {
            setStep(2);
            setOTP('');
          }}
          variant="secondary"
          style={{ flex: 1, marginRight: theme.spacing.sm }}
          disabled={loading}
        />
        <Button
          title={loading ? 'Executing...' : 'Confirm Action'}
          onPress={handleOTPSubmit}
          variant="danger"
          style={{ flex: 1 }}
          disabled={loading || otp.length !== 6}
        />
      </View>
    </>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <View style={styles.dialogContainer}>
          <Card style={styles.dialog}>
            <TouchableOpacity
              onPress={handleClose}
              style={styles.closeButton}
              disabled={loading}
            >
              <Ionicons name="close" size={24} color={theme.colors.textSecondary} />
            </TouchableOpacity>

            {step === 1 && renderStep1()}
            {step === 2 && renderStep2()}
            {step === 3 && renderStep3()}
          </Card>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  dialogContainer: {
    width: '100%',
    maxWidth: 400,
  },
  dialog: {
    padding: theme.spacing.xl,
  },
  closeButton: {
    position: 'absolute',
    top: theme.spacing.md,
    right: theme.spacing.md,
    zIndex: 10,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  title: {
    fontSize: theme.fonts.sizes.xl,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.md,
    textAlign: 'center',
  },
  description: {
    fontSize: theme.fonts.sizes.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.lg,
    textAlign: 'center',
    lineHeight: 20,
  },
  requirementsList: {
    marginBottom: theme.spacing.lg,
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surfaceSecondary,
    borderRadius: theme.radius.md,
  },
  requirementText: {
    fontSize: theme.fonts.sizes.sm,
    color: theme.colors.textPrimary,
    marginLeft: theme.spacing.md,
    flex: 1,
  },
  actionInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surfaceSecondary,
    borderRadius: theme.radius.md,
    marginBottom: theme.spacing.xl,
  },
  actionInfoLabel: {
    fontSize: theme.fonts.sizes.sm,
    color: theme.colors.textSecondary,
    fontWeight: '600',
  },
  actionInfoValue: {
    fontSize: theme.fonts.sizes.sm,
    color: theme.colors.textPrimary,
    fontWeight: '700',
  },
  stepIndicator: {
    backgroundColor: theme.colors.primary + '20',
    padding: theme.spacing.sm,
    borderRadius: theme.radius.md,
    marginBottom: theme.spacing.lg,
  },
  stepText: {
    fontSize: theme.fonts.sizes.xs,
    color: theme.colors.primary,
    fontWeight: '600',
    textAlign: 'center',
  },
  input: {
    marginBottom: theme.spacing.md,
  },
  otpInput: {
    marginBottom: theme.spacing.md,
    fontSize: theme.fonts.sizes.xl,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 8,
  },
  otpSentContainer: {
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  otpSentText: {
    fontSize: theme.fonts.sizes.sm,
    color: theme.colors.success,
    fontWeight: '600',
    marginTop: theme.spacing.sm,
  },
  resendButton: {
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  resendText: {
    fontSize: theme.fonts.sizes.sm,
    color: theme.colors.primary,
    fontWeight: '600',
  },
  errorText: {
    fontSize: theme.fonts.sizes.sm,
    color: theme.colors.error,
    marginBottom: theme.spacing.md,
    textAlign: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
});
