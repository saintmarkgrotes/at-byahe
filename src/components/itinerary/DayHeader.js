import { fonts, rem } from '../../constants/typography';
import { Pressable, View, StyleSheet } from 'react-native';
import { Circle, CircleCheck } from 'lucide-react-native';
import colors from '../../constants/colors';
import { AppText } from '../common';

// The day review stays separate from the individual activity checks.
export default function DayHeader({ dayLabel, dateLabel, done, onToggleDone }) {
  const Icon = done ? CircleCheck : Circle;
  return (
    <View style={styles.header}>
      <View>
        <AppText accessibilityRole="header" style={styles.day}>
          {dayLabel}
        </AppText>
        <AppText style={styles.date}>{dateLabel}</AppText>
      </View>

      <Pressable
        onPress={onToggleDone}
        accessibilityRole="checkbox"
        accessibilityLabel={`Mark day done, ${dayLabel}`}
        accessibilityState={{ checked: done }}
        style={({ pressed }) => [styles.toggle, pressed && styles.pressed]}
      >
        <Icon size={20} color={colors.brand[700]} strokeWidth={2} aria-hidden />
        <AppText style={styles.label}>{done ? 'Day done' : 'Mark day done'}</AppText>
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.brand[100],
    borderTopLeftRadius: rem(1.5),
    borderTopRightRadius: rem(1.5),
  },
  day: {
    fontFamily: fonts.extrabold,
    fontSize: rem(1.375),
    lineHeight: rem(1.75),
  },
  date: {
    fontFamily: fonts.medium,
    fontSize: rem(0.875),
    color: '#40594D',
  },
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 48,
  },
  pressed: {
    opacity: 0.75,
  },
  label: {
    fontFamily: fonts.bold,
    fontSize: rem(0.875),
    color: colors.brand[700],
  },
});
