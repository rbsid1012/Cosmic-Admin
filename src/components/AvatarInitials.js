import React, { useState } from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { theme } from '../theme/colors';

const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const SIZES = { sm: 32, md: 40, lg: 52, xl: 72 };

// Real photo when profiles.avatar_url is set; falls back to a neutral dark
// initials circle otherwise (or if the image fails to load). No per-person
// rainbow coloring — the only accent is the optional highlight ring.
export default function AvatarInitials({ name, imageUrl, size = 'md', highlight = false, style }) {
  const [imageFailed, setImageFailed] = useState(false);
  const dimension = typeof size === 'number' ? size : SIZES[size] || SIZES.md;
  const showImage = !!imageUrl && !imageFailed;

  return (
    <View
      style={[
        styles.circle,
        {
          width: dimension,
          height: dimension,
          borderRadius: dimension / 2,
          borderWidth: highlight ? 2 : 0,
        },
        style,
      ]}
    >
      {showImage ? (
        <Image
          source={{ uri: imageUrl }}
          style={{ width: dimension, height: dimension, borderRadius: dimension / 2 }}
          onError={() => setImageFailed(true)}
        />
      ) : (
        <Text style={[styles.initials, { fontSize: dimension * 0.36 }]}>
          {getInitials(name)}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    backgroundColor: theme.colors.surfaceTertiary,
    borderColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  initials: {
    color: theme.colors.textPrimary,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
