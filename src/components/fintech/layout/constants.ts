/** anchr design tokens (brand kit v2.0, palette: Elegant Greens). Mirrors the CSS variables in index.css. */
export const theme = {
  primary: '#17353A',
  primaryHover: '#102A2E',
  primaryLight: '#A3C9A8',
  primarySubtle: '#DCE6D5',
  primaryMuted: '#C8DBC5',
  accent: '#50808E',
  accentSubtle: '#E9E5D6',
  ink: '#0E1F21',
  inkMuted: '#4A5F62',
  inkLight: '#566A6D',
  surface: '#F5F2E8',
  surfaceRaised: '#FBFAF5',
  border: '#D9D4BE',
  borderLight: '#E9E5D6',
  success: '#1F6B3A',
  error: '#A32323',
  cardFrom: '#17353A',
  cardTo: '#365E68',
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
