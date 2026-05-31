import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radii } from '../theme/tokens';

type Props = {
  label: string;
  color?: string;
  bg?: string;
  icon?: ReactNode;
};

export function StatusPill({ label, color = colors.teal, bg = colors.mint, icon }: Props) {
  return (
    <View style={[styles.pill, { backgroundColor: bg }]}>
      {icon}
      <Text style={[styles.label, { color }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignItems: 'center',
    borderRadius: radii.sm,
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '800',
  },
});
