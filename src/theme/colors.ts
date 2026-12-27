export type ThemeColors = {
  primary: string;
  primaryDeep: string;
  primaryLight: string;
  primaryTint: string;
  accent: string;
  accentBright: string;
  background: string;
  surface: string;
  surfaceElevated: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  divider: string;
  error: string;
  errorLight: string;
  success: string;
  successLight: string;
  warning: string;
  warningLight: string;
  wave1: string;
  wave2: string;
  wave3: string;
};

export const lightColors: ThemeColors = {
  primary: '#1769AA',
  primaryDeep: '#124B78',
  primaryLight: '#E6F0FA',
  primaryTint: 'rgba(23, 105, 170, 0.09)',
  accent: '#347FB7',
  accentBright: '#5B98C9',
  background: '#F7F9FC',
  surface: '#FFFFFF',
  surfaceElevated: '#F0F5FA',
  textPrimary: '#17324D',
  textSecondary: '#526B82',
  textMuted: '#6A8298',
  border: '#D6E2EC',
  divider: '#E8EDF2',
  error: '#B42318',
  errorLight: '#FEECEB',
  success: '#0E7C53',
  successLight: '#E6F6EF',
  warning: '#B54708',
  warningLight: '#FEF3E6',
  wave1: '#72A8D4',
  wave2: '#BDD5EA',
  wave3: '#EAF2F8',
};

export const darkColors: ThemeColors = {
  primary: '#5AA9E6',
  primaryDeep: '#84C1F0',
  primaryLight: 'rgba(90, 169, 230, 0.16)',
  primaryTint: 'rgba(90, 169, 230, 0.12)',
  accent: '#6CB4EC',
  accentBright: '#8EC8F2',
  background: '#0B1320',
  surface: '#131E30',
  surfaceElevated: '#1A283E',
  textPrimary: '#EAF1F8',
  textSecondary: '#A8BDD1',
  textMuted: '#7891AA',
  border: '#253752',
  divider: '#1D2C43',
  error: '#F97066',
  errorLight: 'rgba(249, 112, 102, 0.15)',
  success: '#32D583',
  successLight: 'rgba(50, 213, 131, 0.15)',
  warning: '#FDB022',
  warningLight: 'rgba(253, 176, 34, 0.15)',
  wave1: '#234C74',
  wave2: '#1A3857',
  wave3: '#13273E',
};

// Default export preserved for compatibility
export const colors = lightColors;
