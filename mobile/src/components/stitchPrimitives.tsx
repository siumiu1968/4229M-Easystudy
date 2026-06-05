import { ReactNode } from 'react';
import {
  Image,
  ImageSourcePropType,
  Pressable,
  StyleSheet,
  StyleProp,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  AlertTriangle,
  Bell,
  BookOpen,
  Building2,
  ChevronLeft,
  CircleUserRound,
  Home,
  Hourglass,
  LucideProps,
  MapPin,
  Search,
  Settings,
} from 'lucide-react-native';

import { StitchTheme } from '../theme/stitchTheme';

export type TabKey = 'home' | 'rooms' | 'queue' | 'profile';

export type IconComponent = React.ComponentType<LucideProps>;

export function ScreenShell({
  children,
  theme,
}: {
  children: ReactNode;
  theme: StitchTheme;
}) {
  return (
    <LinearGradient
      colors={
        theme.dark
          ? ['#0B101A', '#17130B', '#082118']
          : ['#F7F9FF', '#EAFBFF', '#FFF8DF']
      }
      style={styles.shell}
    >
      {children}
    </LinearGradient>
  );
}

export function AppHeader({
  title,
  theme,
  logoSource,
  showBack,
  onBack,
  right,
}: {
  title: string;
  theme: StitchTheme;
  logoSource?: ImageSourcePropType;
  showBack?: boolean;
  onBack?: () => void;
  right?: ReactNode;
}) {
  return (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        {showBack ? (
          <IconButton
            icon={ChevronLeft}
            theme={theme}
            onPress={onBack ?? (() => undefined)}
            label="Back"
          />
        ) : null}
        {logoSource ? <Image source={logoSource} style={styles.headerLogo} /> : null}
        <Text style={[styles.headerTitle, { color: theme.colors.primary, fontFamily: theme.font.heading }]}>
          {title}
        </Text>
      </View>
      {right ?? <Bell color={theme.colors.text} size={22} />}
    </View>
  );
}

export function BottomNav({
  active,
  theme,
  onSelect,
  labels,
}: {
  active: TabKey;
  theme: StitchTheme;
  onSelect: (tab: TabKey) => void;
  labels?: Record<TabKey, string>;
}) {
  const items: Array<{ key: TabKey; label: string; icon: IconComponent }> = [
    { key: 'home', label: labels?.home ?? 'Home', icon: Home },
    { key: 'rooms', label: labels?.rooms ?? 'Study rooms', icon: Building2 },
    { key: 'queue', label: labels?.queue ?? 'Queue', icon: Hourglass },
    { key: 'profile', label: labels?.profile ?? 'Profile', icon: CircleUserRound },
  ];

  return (
    <View
      style={[
        styles.nav,
        {
          backgroundColor: theme.colors.nav,
          borderColor: theme.colors.outlineSoft,
        },
      ]}
    >
      {items.map((item) => {
        const isActive = item.key === active;
        const Icon = item.icon;
        return (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={item.label}
            key={item.key}
            onPress={() => onSelect(item.key)}
            style={({ pressed }) => [
              styles.navItem,
              isActive && {
                backgroundColor: theme.dark ? 'rgba(246, 200, 59, 0.30)' : 'rgba(46, 212, 111, 0.20)',
              },
              pressed && { opacity: 0.78 },
            ]}
          >
            <View style={styles.navIconWrap}>
              <Icon
                color={isActive ? (theme.dark ? theme.colors.onPrimary : theme.colors.secondary) : theme.colors.muted}
                size={20}
                strokeWidth={2.2}
              />
            </View>
            <Text
              style={[
                styles.navText,
                {
                  color: isActive
                    ? theme.dark
                      ? theme.colors.primary
                      : theme.colors.secondary
                    : theme.colors.muted,
                },
              ]}
            >
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Card({
  children,
  theme,
  style,
}: {
  children: ReactNode;
  theme: StitchTheme;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.outlineSoft,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function Chip({
  children,
  theme,
  tone = 'primary',
}: {
  children: ReactNode;
  theme: StitchTheme;
  tone?: 'primary' | 'success' | 'warning' | 'danger' | 'neutral';
}) {
  const tones = {
    primary: [theme.colors.primaryContainer, theme.dark ? theme.colors.onPrimary : theme.colors.onPrimary],
    success: [theme.colors.successContainer, theme.colors.success],
    warning: [theme.colors.warningContainer, theme.colors.warning],
    danger: [theme.colors.errorContainer, theme.dark ? '#FFDAD6' : '#93000A'],
    neutral: [theme.colors.surfaceLow, theme.colors.muted],
  } as const;
  const [bg, color] = tones[tone];
  return (
    <View style={[styles.chip, { backgroundColor: bg }]}>
      <Text style={[styles.chipText, { color }]} numberOfLines={1}>
        {children}
      </Text>
    </View>
  );
}

export function PrimaryButton({
  label,
  theme,
  icon: Icon,
  onPress,
  disabled,
  variant = 'filled',
  style,
}: {
  label: string;
  theme: StitchTheme;
  icon?: IconComponent;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'filled' | 'outline' | 'soft' | 'danger';
  style?: StyleProp<ViewStyle>;
}) {
  const filled = variant === 'filled';
  const danger = variant === 'danger';
  const bg = danger
    ? theme.colors.error
    : filled
      ? theme.colors.primaryContainer
      : variant === 'soft'
        ? theme.dark
          ? theme.colors.secondaryContainer
          : theme.colors.secondaryContainer
        : 'transparent';
  const color = danger
    ? '#FFFFFF'
    : filled
      ? theme.colors.onPrimary
      : variant === 'soft'
        ? theme.dark
          ? theme.colors.secondary
          : theme.colors.secondary
        : theme.colors.primary;

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: bg,
          borderColor: variant === 'outline' ? theme.colors.primary : bg,
          opacity: disabled ? 0.48 : pressed ? 0.82 : 1,
        },
        style,
      ]}
    >
      {Icon ? <Icon color={color} size={18} /> : null}
      <Text style={[styles.buttonText, { color }]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

export function IconButton({
  icon: Icon,
  theme,
  onPress,
  label,
}: {
  icon: IconComponent;
  theme: StitchTheme;
  onPress: () => void;
  label: string;
}) {
  return (
    <Pressable accessibilityLabel={label} accessibilityRole="button" onPress={onPress} style={styles.iconButton}>
      <Icon color={theme.colors.primary} size={22} />
    </Pressable>
  );
}

export function SearchBox({ theme, placeholder }: { theme: StitchTheme; placeholder: string }) {
  return (
    <View
      style={[
        styles.searchBox,
        {
          backgroundColor: theme.colors.surfaceHigh,
          borderColor: theme.colors.outlineSoft,
        },
      ]}
    >
      <Search color={theme.colors.muted} size={18} />
      <Text style={[styles.searchText, { color: theme.colors.muted }]}>{placeholder}</Text>
    </View>
  );
}

export function ProgressBar({
  value,
  theme,
  danger,
}: {
  value: number;
  theme: StitchTheme;
  danger?: boolean;
}) {
  return (
    <View style={[styles.progressTrack, { backgroundColor: theme.colors.surfaceHigh }]}>
      <View
        style={[
          styles.progressFill,
          {
            width: `${Math.max(0, Math.min(100, value))}%`,
            backgroundColor: danger ? theme.colors.error : theme.colors.primaryContainer,
          },
        ]}
      />
    </View>
  );
}

export function HeroImage({
  source,
  theme,
  children,
  height = 132,
}: {
  source: ImageSourcePropType;
  theme: StitchTheme;
  children?: ReactNode;
  height?: number;
}) {
  return (
    <View style={[styles.hero, { height, backgroundColor: theme.colors.surfaceHigh }]}>
      <Image source={source} style={styles.heroImage} />
      <LinearGradient
        colors={
          theme.dark
            ? ['rgba(0,0,0,0.20)', 'rgba(0,0,0,0.68)']
            : ['rgba(0,72,141,0.04)', 'rgba(0,72,141,0.58)']
        }
        style={styles.heroScrim}
      />
      {children ? <View style={styles.heroContent}>{children}</View> : null}
    </View>
  );
}

export function GradientPanel({
  children,
  theme,
  style,
}: {
  children: ReactNode;
  theme: StitchTheme;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <LinearGradient
      colors={
        theme.dark
          ? ['#231F16', '#352A0E', '#11241B']
          : ['#EAF4FF', '#E7FBEE', '#FFF5D1']
      }
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.gradientPanel, style]}
    >
      {children}
    </LinearGradient>
  );
}

export function EmptyNotice({
  title,
  text,
  theme,
}: {
  title: string;
  text: string;
  theme: StitchTheme;
}) {
  return (
    <View style={[styles.notice, { backgroundColor: theme.colors.surfaceLow, borderColor: theme.colors.outlineSoft }]}>
      <AlertTriangle color={theme.colors.warning} size={18} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.noticeTitle, { color: theme.colors.text }]}>{title}</Text>
        <Text style={[styles.noticeText, { color: theme.colors.muted }]}>{text}</Text>
      </View>
    </View>
  );
}

export function MetaRow({
  icon: Icon,
  label,
  theme,
}: {
  icon: IconComponent;
  label: string;
  theme: StitchTheme;
}) {
  return (
    <View style={styles.metaRow}>
      <Icon color={theme.colors.muted} size={15} />
      <Text style={[styles.metaText, { color: theme.colors.muted }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

export const commonIcons = {
  BookOpen,
  MapPin,
  Settings,
};

const styles = StyleSheet.create({
  shell: {
    flex: 1,
    maxWidth: 520,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    height: 56,
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  headerLeft: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
    flexShrink: 1,
  },
  headerLogo: {
    borderRadius: 9,
    height: 32,
    width: 32,
  },
  headerTitle: {
    flexShrink: 1,
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: 0,
  },
  nav: {
    alignSelf: 'center',
    borderTopWidth: 1,
    bottom: 0,
    flexDirection: 'row',
    height: 84,
    justifyContent: 'space-around',
    maxWidth: 520,
    paddingBottom: 8,
    paddingHorizontal: 8,
    paddingTop: 8,
    position: 'absolute',
    width: '100%',
  },
  navItem: {
    alignItems: 'center',
    borderRadius: 999,
    flex: 1,
    gap: 4,
    justifyContent: 'center',
    minHeight: 64,
    paddingHorizontal: 2,
  },
  navIconWrap: {
    alignItems: 'center',
    borderRadius: 999,
    height: 28,
    justifyContent: 'center',
    width: 40,
  },
  navText: {
    fontSize: 11,
    fontWeight: '700',
  },
  card: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 14,
  },
  chip: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  chipText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  button: {
    alignItems: 'center',
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: 14,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '800',
  },
  iconButton: {
    alignItems: 'center',
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  searchBox: {
    alignItems: 'center',
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    height: 44,
    paddingHorizontal: 12,
  },
  searchText: {
    fontSize: 13,
  },
  progressTrack: {
    borderRadius: 99,
    height: 5,
    overflow: 'hidden',
  },
  progressFill: {
    borderRadius: 99,
    height: '100%',
  },
  hero: {
    borderRadius: 10,
    overflow: 'hidden',
  },
  heroImage: {
    height: '100%',
    width: '100%',
  },
  heroScrim: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  heroContent: {
    bottom: 12,
    left: 12,
    position: 'absolute',
    right: 12,
  },
  notice: {
    alignItems: 'flex-start',
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 10,
    padding: 12,
  },
  gradientPanel: {
    borderRadius: 10,
    overflow: 'hidden',
    padding: 14,
  },
  noticeTitle: {
    fontSize: 13,
    fontWeight: '800',
  },
  noticeText: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: 2,
  },
  metaRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  metaText: {
    flex: 1,
    fontSize: 12,
  },
});
