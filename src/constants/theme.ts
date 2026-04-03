export const COLORS = {
  primary: "#FF6B35",
  primaryLight: "#FF8F61",
  primaryDark: "#E55A25",
  secondary: "#FFB347",
  secondaryLight: "#FFC875",
  accent: "#D32F2F",
  accentLight: "#EF5350",
  background: "#FFF8F0",
  backgroundDark: "#FFF0E0",
  surface: "#FFFFFF",
  surfaceElevated: "#FFFAF5",
  text: "#3E2723",
  textSecondary: "#6D4C41",
  textLight: "#8D6E63",
  textOnPrimary: "#FFFFFF",
  border: "#FFCCBC",
  borderLight: "#FFE0CC",
  success: "#66BB6A",
  error: "#EF5350",
  warning: "#FFA726",
  shadow: "#3E2723",
  overlay: "rgba(62, 39, 35, 0.5)",
  mapWater: "#B3E5FC",
  mapLand: "#FFF3E0",
  // Brand colors for OAuth providers
  googleBlue: "#4285F4",
  appleBlack: "#000000",
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const RADII = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
} as const;

export const FONT_SIZES = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 22,
  xxl: 28,
  hero: 36,
} as const;

export const FONT_WEIGHTS = {
  regular: "400" as const,
  medium: "500" as const,
  semibold: "600" as const,
  bold: "700" as const,
  extrabold: "800" as const,
  black: "900" as const,
} as const;

// Fixed-size icon container dimensions
export const ICON_SIZES = {
  sm: 32,
  md: 48,
  lg: 64,
  xl: 80,
} as const;

// Emoji font sizes for consistent visual scale
export const EMOJI_SIZES = {
  md: 20,
  lg: 24,
  xl: 32,
  xxl: 48,
  hero: 64,
  display: 80,
} as const;

export const SHADOWS = {
  sm: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
} as const;

export const ANIMATION = {
  springWobble: {
    type: "spring" as const,
    damping: 10,
    stiffness: 150,
  },
  springBouncy: {
    type: "spring" as const,
    damping: 12,
    stiffness: 200,
  },
  springGentle: {
    type: "spring" as const,
    damping: 20,
    stiffness: 150,
  },
  springSnappy: {
    type: "spring" as const,
    damping: 15,
    stiffness: 300,
  },
  duration: {
    fast: 200,
    normal: 300,
    slow: 500,
  },
  // Stagger delay multipliers for list entrance animations (ms per item)
  staggerDelay: {
    fast: 30,
    normal: 50,
    slow: 60,
  },
} as const;
