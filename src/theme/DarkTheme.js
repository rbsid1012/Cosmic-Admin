/**
 * COSMIC ATTIRE - Dark Theme (Admin App)
 * 
 * STRICT ENFORCEMENT:
 * - This is the ONLY theme used in admin app
 * - No light theme, no system theme switching
 * - Colors are locked and cannot be modified
 * - Premium dark aesthetic matching main app
 */

export const DarkTheme = {
  colors: {
    // Primary
    primary: '#6366f1', // Indigo
    primaryDark: '#4f46e5',
    
    // Background - Deep dark for premium feel
    background: '#1a1a2e',
    surfacePrimary: '#16213e',
    surfaceSecondary: '#0f3460',
    surfaceTertiary: '#e94560',
    
    // Text
    textPrimary: '#ffffff',
    textSecondary: '#a1a1a1',
    textTertiary: '#777777',
    
    // Status colors
    success: '#10b981',
    successLight: '#d1fae5',
    warning: '#f59e0b',
    warningLight: '#fef3c7',
    error: '#ef4444',
    errorLight: '#fee2e2',
    info: '#3b82f6',
    infoLight: '#dbeafe',
    
    // State colors
    active: '#22c55e',
    inactive: '#6b7280',
    blocked: '#ef4444',
    blocked_admin: '#dc2626',
    
    // Borders
    border: '#2d2d44',
    borderLight: '#3d3d54',
    
    // Overlay - Adjusted for deeper shadows
    overlay: 'rgba(0, 0, 0, 0.6)',
    overlayDark: 'rgba(0, 0, 0, 0.85)',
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
  
  // Enhanced shadows for premium depth
  shadows: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.35,
      shadowRadius: 1.41,
      elevation: 2,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.4,
      shadowRadius: 3.84,
      elevation: 5,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.45,
      shadowRadius: 4.65,
      elevation: 8,
    },
  },
};

// Force dark theme - no switching allowed
export const theme = DarkTheme;
export default DarkTheme;
