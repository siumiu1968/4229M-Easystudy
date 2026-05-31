import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme/tokens';
import { Card } from './Card';

type Props = {
  icon: ReactNode;
  label: string;
  value: string;
  detail: string;
};

export function MetricCard({ icon, label, value, detail }: Props) {
  return (
    <Card style={styles.card}>
      <View style={styles.labelRow}>
        {icon}
        <Text style={styles.label}>{label}</Text>
      </View>
      <Text style={styles.value} numberOfLines={1}>
        {value}
      </Text>
      <Text style={styles.detail} numberOfLines={2}>
        {detail}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 116,
  },
  labelRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  label: {
    color: colors.text,
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
  },
  value: {
    color: colors.teal,
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: 0,
  },
  detail: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18,
  },
});
