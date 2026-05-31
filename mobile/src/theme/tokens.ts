import { SeatStatus } from '../types/easystudy';

export const colors = {
  bg: '#F7FAF9',
  surface: '#FFFFFF',
  surfaceAlt: '#F2F7F5',
  border: '#DCE7E3',
  text: '#18231F',
  muted: '#65736E',
  teal: '#008577',
  tealDark: '#006E63',
  mint: '#DDF5EB',
  green: '#138A48',
  blue: '#2C7ABE',
  blueSoft: '#E6F1FB',
  amber: '#B77700',
  amberSoft: '#FFF5DB',
  red: '#D92835',
  redSoft: '#FDE8EA',
  gray: '#B9C0BE',
  graySoft: '#F0F2F1',
};

export const radii = {
  sm: 6,
  md: 8,
};

export const statusMeta: Record<
  SeatStatus,
  { label: string; color: string; bg: string; border: string; symbol: string }
> = {
  available: {
    label: 'Available',
    color: colors.green,
    bg: '#E9F8EF',
    border: '#A8E0BF',
    symbol: 'S',
  },
  occupied: {
    label: 'Occupied',
    color: '#5D6462',
    bg: colors.graySoft,
    border: '#D5DAD8',
    symbol: 'P',
  },
  releasing_soon: {
    label: 'Releasing Soon',
    color: colors.amber,
    bg: colors.amberSoft,
    border: '#F2C45F',
    symbol: 'T',
  },
  handover_pending: {
    label: 'Handover Pending',
    color: colors.blue,
    bg: colors.blueSoft,
    border: '#B5D6F4',
    symbol: 'H',
  },
  claimed: {
    label: 'Claimed (You)',
    color: '#FFFFFF',
    bg: colors.teal,
    border: colors.teal,
    symbol: 'Y',
  },
  unavailable: {
    label: 'Unavailable',
    color: colors.red,
    bg: colors.redSoft,
    border: '#F5B5BA',
    symbol: 'X',
  },
  unknown: {
    label: 'Unknown',
    color: '#747D7A',
    bg: '#F4F5F4',
    border: '#D5DAD8',
    symbol: '?',
  },
};

export const availabilityCopy = {
  many_available: {
    label: 'Many Available',
    shortLabel: 'Available Now',
    color: colors.green,
    bg: '#E9F8EF',
  },
  limited: {
    label: 'Limited Seats',
    shortLabel: 'Limited',
    color: colors.amber,
    bg: colors.amberSoft,
  },
  almost_full: {
    label: 'Almost Full',
    shortLabel: 'Almost Full',
    color: colors.red,
    bg: colors.redSoft,
  },
};
