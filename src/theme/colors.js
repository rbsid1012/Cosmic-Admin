export const theme = {
  colors: {
    // Core palette (mandatory)
    background: '#1F2937',
    card: '#111827',
    eggshell: '#F7F4DC',
    primary: '#D64541',
    primaryDark: '#D64541',
    mutedBronze: '#BFA668',
    textPrimary: '#F7F4DC',
    textSecondary: 'rgba(247,244,220,0.7)',
    textTertiary: 'rgba(247,244,220,0.7)',
    border: 'rgba(255,255,255,0.08)',
    borderLight: 'rgba(255,255,255,0.08)',

    // Surface mapping
    surfacePrimary: '#1F2937',
    surfaceSecondary: '#111827',
    surfaceTertiary: '#111827',

    // Status mapping (kept within palette)
    success: '#BFA668',
    successLight: '#BFA668',
    warning: '#D64541',
    warningLight: '#D64541',
    error: '#D64541',
    errorLight: '#D64541',
    info: '#BFA668',
    infoLight: '#BFA668',

    // State colors
    active: '#BFA668',
    inactive: 'rgba(247,244,220,0.7)',
    blocked: '#D64541',
    blocked_admin: '#D64541',

    // Overlay
    overlay: 'rgba(0, 0, 0, 0.5)',
    overlayDark: 'rgba(0, 0, 0, 0.8)',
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
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
  },
  
  shadows: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.2,
      shadowRadius: 1.41,
      elevation: 2,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      elevation: 5,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 4.65,
      elevation: 8,
    },
  },
};

export const defaultTheme = 'dark';
