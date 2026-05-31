import { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, ViewStyle } from 'react-native';

import { colors, radii } from '../theme/tokens';

type Props = {
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'outline' | 'danger' | 'soft';
  style?: ViewStyle;
  onPress: () => void;
};

export function PrimaryButton({
  label,
  icon,
  disabled,
  loading,
  onPress,
  style,
  variant = 'primary',
}: Props) {
  const variantStyle = styles[variant];
  const labelStyle = variant === 'primary' || variant === 'danger' ? styles.lightLabel : styles.darkLabel;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variantStyle,
        style,
        (disabled || loading) && styles.disabled,
        pressed && !disabled ? styles.pressed : null,
      ]}
    >
      {loading ? <ActivityIndicator color={variant === 'outline' ? colors.teal : '#FFFFFF'} /> : icon}
      <Text style={[styles.label, labelStyle]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderRadius: radii.sm,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  label: {
    fontSize: 14,
    fontWeight: '800',
  },
  primary: {
    backgroundColor: colors.teal,
  },
  outline: {
    backgroundColor: colors.surface,
    borderColor: colors.teal,
    borderWidth: 1,
  },
  danger: {
    backgroundColor: colors.red,
  },
  soft: {
    backgroundColor: colors.mint,
  },
  lightLabel: {
    color: '#FFFFFF',
  },
  darkLabel: {
    color: colors.teal,
  },
  disabled: {
    opacity: 0.55,
  },
  pressed: {
    opacity: 0.82,
  },
});
