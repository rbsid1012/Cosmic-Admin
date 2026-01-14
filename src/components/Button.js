import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { theme } from '../theme/colors';

export const Button = ({
  onPress,
  title,
  loading = false,
  disabled = false,
  variant = 'primary', // 'primary', 'secondary', 'danger', 'warning', 'success'
  size = 'md', // 'sm', 'md', 'lg'
  style,
  textStyle,
}) => {
  const buttonStyle = [
    styles.button,
    styles[`button_${size}`],
    styles[`button_${variant}`],
    disabled && styles.buttonDisabled,
    style,
  ];

  const textSize = {
    sm: theme.fonts?.sizes?.sm || 14,
    md: theme.fonts?.sizes?.md || 16,
    lg: theme.fonts?.sizes?.lg || 18,
  }[size];

  const handlePress = () => {
    try {
      if (typeof onPress === 'function') {
        onPress();
      }
    } catch (e) {
      console.warn('Button press error:', e);
    }
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      disabled={loading || disabled}
      activeOpacity={0.7}
      style={buttonStyle}
    >
      {loading ? (
        <ActivityIndicator 
          color={variant === 'primary' ? '#fff' : (theme.colors?.primary || '#007AFF')}
          size="small"
        />
      ) : (
        <Text
          style={[
            styles.buttonText,
            styles[`buttonText_${variant}`],
            { fontSize: textSize },
            textStyle,
          ]}
        >
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: theme.radius.md,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  button_sm: {
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
  },
  button_md: {
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
  },
  button_lg: {
    paddingVertical: theme.spacing.lg,
    paddingHorizontal: theme.spacing.xxl,
  },
  button_primary: {
    backgroundColor: theme.colors.primary,
  },
  button_secondary: {
    backgroundColor: theme.colors.surfaceTertiary,
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  button_danger: {
    backgroundColor: theme.colors.error,
  },
  button_warning: {
    backgroundColor: theme.colors.warning,
  },
  button_success: {
    backgroundColor: theme.colors.success,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    fontWeight: '600',
    textAlign: 'center',
  },
  buttonText_primary: {
    color: '#fff',
  },
  buttonText_secondary: {
    color: theme.colors.primary,
  },
  buttonText_danger: {
    color: '#fff',
  },
  buttonText_warning: {
    color: '#fff',
  },
  buttonText_success: {
    color: '#fff',
  },
});
