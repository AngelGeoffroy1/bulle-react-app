import { StyleSheet, TextStyle, Platform } from 'react-native';

// Colors
export const Colors = {
  // Primary accent color
  accent: '#279af1',

  // Background colors
  background: '#FFFFFF',
  cardBackground: '#F2F2F7',
  tertiaryBackground: '#E5E5EA',

  // Text colors
  textPrimary: '#000000',
  textSecondary: '#3C3C43',
  textTertiary: '#8E8E93',

  // Semantic colors
  success: '#34C759',
  error: '#FF3B30',
  warning: '#FF9500',

  // Other
  white: '#FFFFFF',
  black: '#000000',
  overlay: 'rgba(0, 0, 0, 0.5)',
};

// Dark mode colors (for future use)
export const DarkColors = {
  accent: '#279af1',
  background: '#000000',
  cardBackground: '#1C1C1E',
  tertiaryBackground: '#2C2C2E',
  textPrimary: '#FFFFFF',
  textSecondary: '#EBEBF5',
  textTertiary: '#8E8E93',
  success: '#30D158',
  error: '#FF453A',
  warning: '#FF9F0A',
  white: '#FFFFFF',
  black: '#000000',
  overlay: 'rgba(0, 0, 0, 0.7)',
};

// Font families
export const FontFamily = {
  regular: 'SpaceGrotesk-Regular',
  semiBold: 'SpaceGrotesk-SemiBold',
  bold: 'SpaceGrotesk-Bold',
};

// Font sizes and styles
export const Typography = {
  largeTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 34,
    lineHeight: 41,
  } as TextStyle,

  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: 28,
    lineHeight: 34,
  } as TextStyle,

  title2: {
    fontFamily: FontFamily.semiBold,
    fontSize: 22,
    lineHeight: 28,
  } as TextStyle,

  title3: {
    fontFamily: FontFamily.semiBold,
    fontSize: 20,
    lineHeight: 25,
  } as TextStyle,

  headline: {
    fontFamily: FontFamily.semiBold,
    fontSize: 17,
    lineHeight: 22,
  } as TextStyle,

  body: {
    fontFamily: FontFamily.regular,
    fontSize: 17,
    lineHeight: 22,
  } as TextStyle,

  callout: {
    fontFamily: FontFamily.regular,
    fontSize: 16,
    lineHeight: 21,
  } as TextStyle,

  subheadline: {
    fontFamily: FontFamily.regular,
    fontSize: 15,
    lineHeight: 20,
  } as TextStyle,

  footnote: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    lineHeight: 18,
  } as TextStyle,

  caption: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    lineHeight: 16,
  } as TextStyle,

  caption2: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    lineHeight: 13,
  } as TextStyle,
};

// Spacing
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

// Border radius
export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

// Shadows
export const Shadows = StyleSheet.create({
  card: {
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  button: {
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
});
