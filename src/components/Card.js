import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { theme } from '../theme/colors';

export const Card = ({ 
  children, 
  style, 
  onPress, 
  pressable = false,
  warning = false,
  error = false,
}) => {
  const containerStyle = [
    styles.card,
    warning && styles.cardWarning,
    error && styles.cardError,
    style,
  ];

  const handlePress = () => {
    try {
      if (typeof onPress === 'function') {
        onPress();
      }
    } catch (e) {
      console.warn('Card press error:', e);
    }
  };

  if (pressable || onPress) {
    return (
      <TouchableOpacity 
        onPress={handlePress}
        activeOpacity={0.7}
        style={containerStyle}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return <View style={containerStyle}>{children}</View>;
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surfaceSecondary,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  cardWarning: {
    borderColor: theme.colors.warning,
    borderWidth: 2,
  },
  cardError: {
    borderColor: theme.colors.error,
    borderWidth: 2,
  },
});
