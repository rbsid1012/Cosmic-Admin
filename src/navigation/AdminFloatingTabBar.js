/**
 * COSMIC ADMIN — Floating tab bar
 * Mirrors the customer app's FloatingTabBar: a floating rounded pill with a
 * spring-animated highlight sliding behind the active tab. Built as a
 * React Navigation custom `tabBar` so it stays driven by the navigator's
 * own role-conditional route list instead of a hardcoded tab array.
 */
import React, { useRef, useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '../theme/colors';

const BAR_H = 62;
const SIDE_PAD = 16;

export default function AdminFloatingTabBar({ state, descriptors, navigation }) {
  const insets = useSafeAreaInsets();
  const routes = state.routes;
  const [barWidth, setBarWidth] = useState(0);
  const translateX = useRef(new Animated.Value(0)).current;

  const tabWidth = barWidth / Math.max(routes.length, 1);

  const onLayout = useCallback((e) => {
    setBarWidth(e.nativeEvent.layout.width);
  }, []);

  useEffect(() => {
    if (barWidth === 0) return;
    Animated.spring(translateX, {
      toValue: tabWidth * state.index,
      damping: 16,
      stiffness: 200,
      useNativeDriver: true,
    }).start();
  }, [state.index, barWidth]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <View
      style={[styles.wrapper, { bottom: Math.max(insets.bottom, 12) + 8 }]}
      pointerEvents="box-none"
    >
      <View style={styles.barShadow}>
        <View style={styles.bar}>
          <View style={styles.inner} onLayout={onLayout}>
            {barWidth > 0 && (
              <Animated.View
                style={[styles.blob, { width: tabWidth, transform: [{ translateX }] }]}
              >
                <View style={styles.blobPill} />
              </Animated.View>
            )}

            {routes.map((route, index) => {
              const { options } = descriptors[route.key];
              const isFocused = state.index === index;
              const label = options.tabBarLabel ?? route.name;
              const renderIcon = options.tabBarIcon;
              const iconColor = isFocused ? theme.colors.background : theme.colors.textTertiary;

              const onPress = () => {
                const event = navigation.emit({
                  type: 'tabPress',
                  target: route.key,
                  canPreventDefault: true,
                });
                if (!isFocused && !event.defaultPrevented) {
                  navigation.navigate(route.name);
                }
              };

              return (
                <TouchableOpacity
                  key={route.key}
                  onPress={onPress}
                  style={styles.tab}
                  activeOpacity={0.75}
                  accessibilityRole="button"
                  accessibilityLabel={label}
                  accessibilityState={{ selected: isFocused }}
                >
                  {renderIcon?.({ color: iconColor, size: 22, focused: isFocused })}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: SIDE_PAD,
    right: SIDE_PAD,
    height: BAR_H,
    zIndex: 100,
  },
  barShadow: {
    flex: 1,
    borderRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 18,
    elevation: 14,
  },
  bar: {
    flex: 1,
    borderRadius: 30,
    overflow: 'hidden',
    backgroundColor: theme.colors.surfacePrimary,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
  },
  inner: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', height: '100%', gap: 2 },
  blob: { position: 'absolute', top: 6, bottom: 6, alignItems: 'center', justifyContent: 'center' },
  blobPill: {
    width: '82%',
    height: '100%',
    borderRadius: 20,
    backgroundColor: theme.colors.textPrimary,
  },
});
