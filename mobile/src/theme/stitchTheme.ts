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
    background: '#F8FAFD',
    surface: '#FFFFFF',
    surfaceLow: '#F1F5F9',
    surfaceHigh: '#F5F8FB',
    text: '#17202B',
    muted: '#526170',
    outline: '#6F7D8B',
    outlineSoft: '#CBD5E1',
    primary: '#064E8C',
    onPrimary: '#FFFFFF',
    primaryContainer: '#0A66A3',
    secondary: '#087A8D',
    secondaryContainer: '#CDEEF3',
    tertiary: '#6E4A12',
    tertiaryContainer: '#F2C46D',
    error: '#BA1A1A',
    errorContainer: '#FFDAD6',
    success: '#0F7A5B',
    successContainer: '#E3F4EE',
    warning: '#83580F',
    warningContainer: '#F6ECD8',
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
    background: '#07111F',
    surface: '#0D1A27',
    surfaceLow: '#11233A',
    surfaceHigh: '#143047',
    text: '#E6F4FA',
    muted: '#9DB1C4',
    outline: '#5E7185',
    outlineSoft: '#24384E',
    primary: '#8FD7FF',
    onPrimary: '#04263D',
    primaryContainer: '#1C73A8',
    secondary: '#6FE5D0',
    secondaryContainer: '#164A50',
    tertiary: '#B7F08A',
    tertiaryContainer: '#2F5632',
    error: '#FFB4AB',
    errorContainer: '#93000A',
    success: '#7DDDB7',
    successContainer: '#123C34',
    warning: '#F7D06E',
    warningContainer: '#49380E',
    nav: '#091626',
  },
  font: {
    heading: 'System',
    body: 'System',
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
