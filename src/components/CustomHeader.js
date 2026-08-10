import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { theme } from '../theme/colors';

// Root/tab-home screens show a small brand mark instead of a back arrow.
// Everything pushed on top of them gets a working back button — no screen
// in the stack should ever be a dead end.
const CustomHeader = ({ title, showBack }) => {
  const navigation = useNavigation();
  const canGoBack = navigation?.canGoBack?.() ?? false;
  const shouldShowBack = showBack ?? canGoBack;

  return (
    <View style={styles.container}>
      {shouldShowBack ? (
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="chevron-back" size={22} color={theme.colors.textPrimary} />
        </TouchableOpacity>
      ) : (
        <View style={styles.mark}>
          <Image source={require('../../assets/images/logo.jpg')} style={styles.markImage} resizeMode="cover" />
        </View>
      )}

      <Text style={styles.title} numberOfLines={1}>{title}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    width: '100%',
  },
  backButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.sm,
  },
  mark: {
    width: 26,
    height: 26,
    borderRadius: 13,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.sm,
  },
  markImage: {
    width: '100%',
    height: '100%',
  },
  title: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '700',
    flexShrink: 1,
  },
});

export default CustomHeader;
