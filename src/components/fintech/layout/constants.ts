/** anchr design tokens — warm teal palette for trust + approachability */
export const theme = {
  primary: '#0F766E',
  primaryHover: '#0D5D56',
  primaryLight: '#14B8A6',
  primarySubtle: '#F0FDFA',
  primaryMuted: '#CCFBF1',
  accent: '#D97706',
  accentSubtle: '#FFFBEB',
  ink: '#1C1917',
  inkMuted: '#78716C',
  inkLight: '#A8A29E',
  surface: '#F5F5F4',
  surfaceRaised: '#FFFFFF',
  border: '#E7E5E4',
  borderLight: '#F5F5F4',
  success: '#059669',
  error: '#DC2626',
  cardFrom: '#134E4A',
  cardTo: '#0F766E',
} as const

export const PHONE_VIEWPORT_HEIGHT = 908

/** @deprecated use theme */
export const designTokens = {
  primary: theme.primary,
  ink: theme.ink,
  inkMuted: theme.inkMuted,
  surface: theme.surface,
  border: theme.border,
} as const
