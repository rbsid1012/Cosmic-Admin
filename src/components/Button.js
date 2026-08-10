import React, { useRef, useCallback } from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../theme/colors';

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

// 3+1: every variant that needs to visually pop uses the one accent (red),
// at two weights (full for danger/warning, standard for primary/success).
// Nothing here reaches for a second hue.
const GRADIENTS = {
  primary:   [theme.colors.primary, theme.colors.primaryDark],
  secondary: [theme.colors.surfaceTertiary, theme.colors.surfaceSecondary],
  danger:    [theme.colors.error, theme.colors.blocked],
  warning:   [theme.colors.error, theme.colors.blocked],
  success:   [theme.colors.primary, theme.colors.primaryDark],
};

const GLOW = {
  primary:   theme.colors.primary,
  secondary: theme.colors.primary,
  danger:    theme.colors.error,
  warning:   theme.colors.error,
  success:   theme.colors.primary,
};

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
  const scale = useRef(new Animated.Value(1)).current; // native driver
  const glow  = useRef(new Animated.Value(0)).current;  // JS driver

  const isDisabled = loading || disabled;

  const handlePressIn = useCallback(() => {
    if (isDisabled) return;
    Animated.spring(scale, { toValue: 0.96, damping: 14, stiffness: 340, useNativeDriver: true }).start();
    Animated.timing(glow, { toValue: 1, duration: 120, useNativeDriver: false }).start();
  }, [isDisabled, scale, glow]);

  const handlePressOut = useCallback(() => {
    if (isDisabled) return;
    Animated.spring(scale, { toValue: 1, damping: 14, stiffness: 300, useNativeDriver: true }).start();
    Animated.timing(glow, { toValue: 0, duration: 220, useNativeDriver: false }).start();
  }, [isDisabled, scale, glow]);

  const handlePress = () => {
    try {
      if (typeof onPress === 'function') onPress();
    } catch (e) {
      console.warn('Button press error:', e);
    }
  };

  const textSize = {
    sm: theme.fonts?.sizes?.sm || 14,
    md: theme.fonts?.sizes?.md || 16,
    lg: theme.fonts?.sizes?.lg || 18,
  }[size];

  const shadowStyle = {
    shadowColor: GLOW[variant] || theme.colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.12, 0.3] }),
    shadowRadius: 16,
    elevation: 10,
  };

  return (
    <Animated.View style={[shadowStyle, isDisabled && styles.disabledWrap, style]}>
      <Animated.View style={{ transform: [{ scale }] }}>
        <AnimatedTouchable
          onPress={handlePress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          disabled={isDisabled}
          activeOpacity={1}
          style={[styles.button, styles[`button_${size}`], variant === 'secondary' && styles.button_secondaryBorder]}
        >
          <LinearGradient
            colors={GRADIENTS[variant] || GRADIENTS.primary}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFillObject}
          />
          {loading ? (
            <ActivityIndicator
              color={variant === 'secondary' ? theme.colors.primary : '#fff'}
              size="small"
            />
          ) : (
            <Text
              style={[
                styles.buttonText,
                { fontSize: textSize, color: variant === 'secondary' ? theme.colors.primary : '#fff' },
                textStyle,
              ]}
            >
              {title}
            </Text>
          )}
        </AnimatedTouchable>
      </Animated.View>
    </Animated.View>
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
    overflow: 'hidden',
  },
  button_secondaryBorder: {
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  button_sm: {
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    minHeight: 36,
  },
  button_md: {
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
  },
  button_lg: {
    paddingVertical: theme.spacing.lg,
    paddingHorizontal: theme.spacing.xxl,
  },
  disabledWrap: {
    opacity: 0.5,
  },
  buttonText: {
    fontWeight: '700',
    letterSpacing: 0.3,
    textAlign: 'center',
  },
});
