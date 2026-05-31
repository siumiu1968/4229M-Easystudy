import { AvailabilityLevel, SeatStatus } from '../types/easystudy';

export type ThemeMode = 'light' | 'night';

export type StitchTheme = {
  mode: ThemeMode;
  dark: boolean;
  colors: {
    background: string;
    surface: string;
    surfaceLow: string;
    surfaceHigh: string;
    text: string;
    muted: string;
    outline: string;
    outlineSoft: string;
    primary: string;
    onPrimary: string;
    primaryContainer: string;
    secondary: string;
    secondaryContainer: string;
    tertiary: string;
    tertiaryContainer: string;
    error: string;
    errorContainer: string;
    success: string;
    successContainer: string;
    warning: string;
    warningContainer: string;
    nav: string;
  };
  font: {
    heading: string;
    body: string;
    label: string;
  };
};

export const lightTheme: StitchTheme = {
  mode: 'light',
  dark: false,
  colors: {
    background: '#F7F9FF',
    surface: '#FFFFFF',
    surfaceLow: '#F1F4FA',
    surfaceHigh: '#EBEEF4',
    text: '#181C20',
    muted: '#424752',
    outline: '#727783',
    outlineSoft: '#C2C6D4',
    primary: '#00488D',
    onPrimary: '#FFFFFF',
    primaryContainer: '#005FB8',
    secondary: '#006E2C',
    secondaryContainer: '#86F898',
    tertiary: '#634100',
    tertiaryContainer: '#FFBA45',
    error: '#BA1A1A',
    errorContainer: '#FFDAD6',
    success: '#00722F',
    successContainer: '#DDFBDD',
    warning: '#825700',
    warningContainer: '#FFEDC7',
    nav: '#FFFFFF',
  },
  font: {
    heading: 'System',
    body: 'System',
    label: 'System',
  },
};

export const nightTheme: StitchTheme = {
  mode: 'night',
  dark: true,
  colors: {
    background: '#17130B',
    surface: '#231F16',
    surfaceLow: '#1F1B12',
    surfaceHigh: '#2E2920',
    text: '#EBE1D3',
    muted: '#D1C5AE',
    outline: '#9A907A',
    outlineSoft: '#4E4634',
    primary: '#FFE8B1',
    onPrimary: '#3D2E00',
    primaryContainer: '#F6C83B',
    secondary: '#DEC485',
    secondaryContainer: '#564512',
    tertiary: '#D7F77B',
    tertiaryContainer: '#BBDA62',
    error: '#FFB4AB',
    errorContainer: '#93000A',
    success: '#BBDA62',
    successContainer: '#2F3A10',
    warning: '#F6C83B',
    warningContainer: '#46370E',
    nav: '#110E06',
  },
  font: {
    heading: 'serif',
    body: 'serif',
    label: 'System',
  },
};

export function getTheme(mode: ThemeMode) {
  return mode === 'night' ? nightTheme : lightTheme;
}

export function statusStyle(theme: StitchTheme, status: SeatStatus) {
  const common = {
    available: {
      label: 'Available',
      color: theme.colors.success,
      bg: theme.colors.successContainer,
      icon: 'S',
    },
    occupied: {
      label: 'Taken',
      color: theme.colors.muted,
      bg: theme.dark ? '#2A261D' : '#EEF1F7',
      icon: 'X',
    },
    releasing_soon: {
      label: 'Releasing soon',
      color: theme.colors.warning,
      bg: theme.colors.warningContainer,
      icon: 'H',
    },
    handover_pending: {
      label: 'Pending',
      color: theme.colors.primary,
      bg: theme.dark ? '#252A17' : '#E6F0FF',
      icon: 'Q',
    },
    claimed: {
      label: 'Claimed',
      color: theme.dark ? theme.colors.onPrimary : theme.colors.onPrimary,
      bg: theme.dark ? theme.colors.primaryContainer : theme.colors.primaryContainer,
      icon: 'Y',
    },
    unavailable: {
      label: 'Unavailable',
      color: theme.colors.error,
      bg: theme.colors.errorContainer,
      icon: '!',
    },
    unknown: {
      label: 'Unknown',
      color: theme.colors.outline,
      bg: theme.dark ? '#211E18' : '#F0F2F7',
      icon: '?',
    },
  } satisfies Record<SeatStatus, { label: string; color: string; bg: string; icon: string }>;
  return common[status];
}

export function availabilityStyle(theme: StitchTheme, level: AvailabilityLevel) {
  const map = {
    many_available: {
      label: 'Many seats',
      color: theme.colors.success,
      bg: theme.colors.successContainer,
    },
    limited: {
      label: 'Moderate',
      color: theme.colors.warning,
      bg: theme.colors.warningContainer,
    },
    almost_full: {
      label: 'Almost full',
      color: theme.colors.error,
      bg: theme.colors.errorContainer,
    },
    no_data: {
      label: 'No live data',
      color: theme.colors.muted,
      bg: theme.colors.surfaceLow,
    },
  } satisfies Record<AvailabilityLevel, { label: string; color: string; bg: string }>;
  return map[level];
}
