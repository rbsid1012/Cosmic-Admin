import React, { useRef, useCallback } from 'react';
import { View, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../theme/colors';

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export const Card = ({
  children,
  style,
  onPress,
  pressable = false,
  warning = false,
  error = false,
  hero = false, // solid red — the one accent, reserved for a single standout card
}) => {
  const scale = useRef(new Animated.Value(1)).current; // native driver only

  const handlePressIn = useCallback(() => {
    Animated.spring(scale, { toValue: 0.98, damping: 16, stiffness: 340, useNativeDriver: true }).start();
  }, [scale]);

  const handlePressOut = useCallback(() => {
    Animated.spring(scale, { toValue: 1, damping: 16, stiffness: 280, useNativeDriver: true }).start();
  }, [scale]);

  const handlePress = () => {
    try {
      if (typeof onPress === 'function') onPress();
    } catch (e) {
      console.warn('Card press error:', e);
    }
  };

  const isPressable = pressable || !!onPress;

  const containerStyle = [
    styles.card,
    hero && styles.cardHero,
    warning && styles.cardWarning,
    error && styles.cardError,
    style,
    isPressable && { transform: [{ scale }] },
  ];

  const content = hero ? (
    <>
      <LinearGradient
        colors={[theme.colors.primary, theme.colors.primaryDark]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />
      {children}
    </>
  ) : (
    children
  );

  if (isPressable) {
    return (
      <AnimatedTouchable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
        style={containerStyle}
      >
        {content}
      </AnimatedTouchable>
    );
  }

  return <View style={containerStyle}>{content}</View>;
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surfaceSecondary,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
    elevation: 3,
  },
  cardHero: {
    borderColor: 'transparent',
    shadowColor: theme.colors.primary,
    shadowOpacity: 0.28,
    shadowRadius: 16,
    elevation: 8,
  },
  cardWarning: {
    borderColor: theme.colors.warning,
    borderLeftWidth: 3,
  },
  cardError: {
    borderColor: theme.colors.error,
    borderLeftWidth: 3,
  },
});
