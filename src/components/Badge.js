import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { theme } from '../theme/colors';

export const Badge = ({ text, color }) => {
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: color },
      ]}
    >
      <Text style={styles.badgeText}>
        {text}
      </Text>
    </View>
  );
};

export const StatusBadge = ({ status, size = 'md' }) => {
  const statusConfig = {
    active: { bg: theme.colors.success, text: 'Active' },
    inactive: { bg: theme.colors.inactive, text: 'Inactive' },
    suspended: { bg: theme.colors.error, text: 'Suspended' },
    temporarily_blocked: { bg: theme.colors.warning, text: 'Temporarily Blocked' },
    permanently_blocked: { bg: theme.colors.error, text: 'Permanently Blocked' },
    disabled: { bg: theme.colors.inactive, text: 'Disabled' },
    enabled: { bg: theme.colors.success, text: 'Enabled' },
    stolen: { bg: '#dc2626', text: 'Stolen' },
    completed: { bg: theme.colors.success, text: 'Completed' },
    pending: { bg: theme.colors.warning, text: 'Pending' },
    failed: { bg: theme.colors.error, text: 'Failed' },
  };

  const config = statusConfig[status] || { bg: theme.colors.inactive, text: status };

  const sizeStyles = {
    sm: { paddingHorizontal: 8, paddingVertical: 4 },
    md: { paddingHorizontal: 12, paddingVertical: 6 },
    lg: { paddingHorizontal: 16, paddingVertical: 8 },
  };

  const fontSize = {
    sm: theme.fonts.sizes.xs,
    md: theme.fonts.sizes.sm,
    lg: theme.fonts.sizes.md,
  }[size];

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: config.bg, ...sizeStyles[size] },
      ]}
    >
      <Text style={[styles.badgeText, { fontSize }]}>
        {config.text}
      </Text>
    </View>
  );
};

export const InfoRow = ({ label, value, copyable = false }) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    // In a real app, use react-native-clipboard
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <TouchableOpacity 
      style={styles.infoRow}
      onPress={copyable ? handleCopy : undefined}
    >
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
      {copied && <Text style={styles.copiedText}>Copied</Text>}
    </TouchableOpacity>
  );
};

export const SectionHeader = ({ title, subtitle }) => {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {subtitle && <Text style={styles.sectionSubtitle}>{subtitle}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    borderRadius: theme.radius.md,
    alignSelf: 'flex-start',
  },
  badgeText: {
    color: '#fff',
    fontWeight: '600',
  },
  infoRow: {
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
    fontWeight: '500',
    flex: 1,
  },
  infoValue: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '600',
    flex: 2,
    textAlign: 'right',
  },
  copiedText: {
    color: theme.colors.success,
    fontSize: theme.fonts.sizes.xs,
    fontWeight: '600',
    marginLeft: theme.spacing.sm,
  },
  sectionHeader: {
    marginBottom: theme.spacing.lg,
    paddingBottom: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  sectionTitle: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.lg,
    fontWeight: '700',
  },
  sectionSubtitle: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
    marginTop: theme.spacing.sm,
  },
});
