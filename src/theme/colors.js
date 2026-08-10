/**
 * COSMIC ATTIRE — Admin Theme
 * ─────────────────────────────────────────────────────────────────
 * Matches the customer app's design language: Monochrome × Signal Red
 * (see cosmic-attire-customer-app-main/src/themeColors.js — dark palette)
 *
 * Admin stays dark-only; this file is the single source of truth —
 * every screen and component reads colors/spacing/radius/fonts from
 * the `theme` object exported here.
 * ─────────────────────────────────────────────────────────────────
 */

export const theme = {
  colors: {
    // Core palette (mandatory)
    background: '#0A0908',
    card: '#1C1917',
    eggshell: '#FAFAFA',
    primary: '#EF4444',
    primaryDark: '#DC2626',
    mutedBronze: '#C9952A',
    textPrimary: '#FAFAFA',
    textSecondary: 'rgba(250,250,250,0.62)',
    textTertiary: 'rgba(250,250,250,0.38)',
    border: 'rgba(255,255,255,0.08)',
    borderLight: 'rgba(255,255,255,0.14)',

    // Surface mapping
    surfacePrimary: '#141210',
    surfaceSecondary: '#1C1917',
    surfaceTertiary: '#242120',

    // Status mapping — 3+1: white/gray/black neutrals, red is the only
    // accent. "Good" states read as plain neutral text (nothing to flag);
    // only things that need attention borrow red, at two weights.
    success: '#FAFAFA',
    successLight: 'rgba(250,250,250,0.08)',
    warning: '#E88A8A',
    warningLight: 'rgba(239,68,68,0.12)',
    error: '#EF4444',
    errorLight: 'rgba(239,68,68,0.16)',
    info: '#FAFAFA',
    infoLight: 'rgba(250,250,250,0.08)',

    // State colors
    active: '#FAFAFA',
    inactive: 'rgba(250,250,250,0.38)',
    blocked: '#B91C1C',
    blocked_admin: '#991B1B',

    // Overlay
    overlay: 'rgba(10,9,8,0.72)',
    overlayDark: 'rgba(10,9,8,0.92)',
  },

  fonts: {
    sizes: {
      xs: 12,
      sm: 14,
      md: 16,
      lg: 18,
      xl: 20,
      xxl: 24,
      xxxl: 32,
    },
    weights: {
      regular: '400',
      medium: '500',
      semibold: '600',
      bold: '700',
    },
  },

  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    xxxl: 32,
  },

  radius: {
    sm: 8,
    md: 12,
    lg: 18,
    xl: 28,
  },

  shadows: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.28,
      shadowRadius: 1.41,
      elevation: 2,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.34,
      shadowRadius: 3.84,
      elevation: 5,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.4,
      shadowRadius: 4.65,
      elevation: 8,
    },
  },
};

export const defaultTheme = 'dark';
