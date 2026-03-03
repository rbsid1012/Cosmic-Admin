import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { theme } from '../theme/colors';

const CustomHeader = ({ title }) => {
  return (
    <View style={styles.container}>
      <Image
        source={require('../../assets/images/1.jpeg')}
        style={styles.logo}
        resizeMode="contain"
      />
      <Text style={styles.title}>{title}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  logo: {
    width: 140,
    height: 30,
    marginBottom: 6,
  },
  title: {
    color: theme.colors.textPrimary,
    fontSize: theme.fonts.sizes.md,
    fontWeight: '600',
  },
});

export default CustomHeader;
