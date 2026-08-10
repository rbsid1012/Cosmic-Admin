import React from 'react';
import { View, ScrollView, StyleSheet, SafeAreaView, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../theme/colors';

const AmbientGlow = () => (
  <LinearGradient
    colors={['rgba(239,68,68,0.045)', 'rgba(10,9,8,0)']}
    start={{ x: 0.5, y: 0 }}
    end={{ x: 0.5, y: 0.5 }}
    style={StyleSheet.absoluteFillObject}
    pointerEvents="none"
  />
);

export const ScreenWrapper = ({ children, style, scrollable = true }) => {
  const content = (
    <View style={[styles.container, style]}>
      {children}
    </View>
  );

  if (scrollable) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <AmbientGlow />
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {content}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <AmbientGlow />
      {content}
    </SafeAreaView>
  );
};

export const LoadingOverlay = ({ visible, message = 'Loading...' }) => {
  if (!visible) return null;

  return (
    <View style={styles.overlay}>
      <View style={styles.loadingBox}>
        <Text style={styles.loadingText}>{message}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.lg,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    // Clears the floating tab bar (62 tall + ~20 bottom offset + margin)
    // on tab-root screens; harmless extra space on pushed screens.
    paddingBottom: 110,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: theme.colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  loadingBox: {
    backgroundColor: theme.colors.surfacePrimary,
    paddingVertical: theme.spacing.xl,
    paddingHorizontal: theme.spacing.xxl,
    borderRadius: theme.radius.lg,
    ...theme.shadows.lg,
  },
  loadingText: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '600',
  },
});
