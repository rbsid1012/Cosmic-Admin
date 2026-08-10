import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { theme } from '../theme/colors';

// One neutral dark pill for every badge — color lives only in a small dot
// + the text, never as a fill. Keeps the 3-neutrals-plus-red palette intact
// even when a screen renders a dozen of these side by side.
export const Badge = ({ text, color }) => {
  return (
    <View style={[styles.badge, styles.badgeSizeMd]}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={[styles.badgeText, { color }]}>{text}</Text>
    </View>
  );
};

export const StatusBadge = ({ status, size = 'md' }) => {
  const statusConfig = {
    active: { tone: theme.colors.success, text: 'Active' },
    inactive: { tone: theme.colors.inactive, text: 'Inactive' },
    suspended: { tone: theme.colors.error, text: 'Suspended' },
    temporarily_blocked: { tone: theme.colors.warning, text: 'Temporarily Blocked' },
    permanently_blocked: { tone: theme.colors.blocked, text: 'Permanently Blocked' },
    disabled: { tone: theme.colors.inactive, text: 'Disabled' },
    enabled: { tone: theme.colors.success, text: 'Enabled' },
    stolen: { tone: theme.colors.blocked_admin, text: 'Stolen' },
    completed: { tone: theme.colors.success, text: 'Completed' },
    pending: { tone: theme.colors.warning, text: 'Pending' },
    failed: { tone: theme.colors.error, text: 'Failed' },
  };

  const config = statusConfig[status] || { tone: theme.colors.inactive, text: status };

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
    <View style={[styles.badge, sizeStyles[size]]}>
      <View style={[styles.dot, { backgroundColor: config.tone }]} />
      <Text style={[styles.badgeText, { fontSize, color: config.tone }]}>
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
      <View style={styles.sectionHeaderRow}>
        <View style={styles.sectionAccentBar} />
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {subtitle && <Text style={styles.sectionSubtitle}>{subtitle}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.surfaceTertiary,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  badgeSizeMd: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  badgeText: {
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    fontSize: 11,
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
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionAccentBar: {
    width: 4,
    height: 16,
    borderRadius: 2,
    backgroundColor: theme.colors.primary,
    marginRight: theme.spacing.sm,
  },
  sectionTitle: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.lg,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  sectionSubtitle: {
    color: theme.colors.textSecondary,
    fontSize: theme.fonts.sizes.sm,
    marginTop: theme.spacing.sm,
    marginLeft: theme.spacing.sm + 4,
  },
});
