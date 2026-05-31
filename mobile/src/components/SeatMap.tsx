import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CheckCircle } from 'lucide-react-native';

import { colors, statusMeta } from '../theme/tokens';
import { Seat } from '../types/easystudy';

type Props = {
  seats: Seat[];
  selectedSeatId: string;
  onSelectSeat: (seat: Seat) => void;
};

export function SeatMap({ seats, selectedSeatId, onSelectSeat }: Props) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Zone A - Seat Map</Text>
      <View style={styles.legend}>
        {Object.entries(statusMeta).map(([status, meta]) => (
          <View key={status} style={styles.legendItem}>
            <View style={[styles.legendSwatch, { backgroundColor: meta.bg, borderColor: meta.border }]} />
            <Text style={styles.legendText}>{meta.label}</Text>
          </View>
        ))}
      </View>

      <View style={styles.grid}>
        {seats.map((seat) => {
          const meta = statusMeta[seat.status];
          const isSelected = seat.seat_id === selectedSeatId;
          return (
            <Pressable
              key={seat.seat_id}
              accessibilityRole="button"
              accessibilityLabel={`${seat.seat_number}, ${meta.label}`}
              onPress={() => onSelectSeat(seat)}
              style={({ pressed }) => [
                styles.seat,
                {
                  backgroundColor: meta.bg,
                  borderColor: isSelected ? colors.teal : meta.border,
                  opacity: pressed ? 0.78 : 1,
                },
                isSelected && styles.selectedSeat,
              ]}
            >
              {isSelected ? (
                <CheckCircle
                  color={seat.status === 'claimed' ? '#FFFFFF' : colors.teal}
                  size={18}
                  style={styles.selectedIcon}
                />
              ) : null}
              <Text
                style={[
                  styles.seatNumber,
                  { color: seat.status === 'claimed' ? '#FFFFFF' : meta.color },
                ]}
              >
                {seat.seat_number}
              </Text>
              <Text style={[styles.seatSymbol, { color: seat.status === 'claimed' ? '#FFFFFF' : meta.color }]}>
                {meta.symbol}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 12,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  legendItem: {
    alignItems: 'center',
    flexBasis: '31%',
    flexDirection: 'row',
    gap: 7,
    minWidth: 100,
  },
  legendSwatch: {
    borderRadius: 5,
    borderWidth: 1,
    height: 16,
    width: 16,
  },
  legendText: {
    color: colors.text,
    fontSize: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },
  seat: {
    alignItems: 'center',
    borderRadius: 7,
    borderWidth: 1,
    height: 72,
    justifyContent: 'center',
    position: 'relative',
    width: '18.3%',
  },
  selectedSeat: {
    borderWidth: 2,
  },
  selectedIcon: {
    position: 'absolute',
    right: 5,
    top: 5,
  },
  seatNumber: {
    fontSize: 14,
    fontWeight: '800',
  },
  seatSymbol: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: 3,
  },
});
