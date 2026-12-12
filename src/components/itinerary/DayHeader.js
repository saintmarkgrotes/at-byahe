import { fonts, rem } from '../../constants/typography';
import { Pressable, View, StyleSheet } from 'react-native';
import { CalendarClock, Circle, CircleCheck } from 'lucide-react-native';
import colors from '../../constants/colors';
import { AppText } from '../common';

// "Day One / Sep 19, 2026 (Sat)" on the left, "Mark day done" toggle on the right
export default function DayHeader({ dayLabel, dateLabel, done, onToggleDone }) {
  return (
    <View style={styles.header}>
      <View>
        <View style={styles.day}>
          <CalendarClock size={20} color={colors.brand[600]} strokeWidth={1.75} />
          <AppText variant="subheading">{dayLabel}</AppText>
        </View>
        <AppText style={styles.date}>{dateLabel}</AppText>
      </View>

      <Pressable
        onPress={onToggleDone}
        hitSlop={8}
        accessibilityRole="checkbox"
        accessibilityState={{
          checked: done,
        }}
        style={styles.doneToggle}
      >
        {done ? (
          <CircleCheck size={20} color={colors.brand[500]} strokeWidth={1.75} />
        ) : (
          <Circle size={20} color={colors.muted} strokeWidth={1.75} />
        )}
        <AppText variant="muted">Mark day done</AppText>
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  header: {
    marginTop: rem(2),
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  day: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rem(0.5),
  },
  date: {
    marginTop: rem(0.25),
    fontFamily: fonts.semibold,
    fontSize: rem(1.25),
    lineHeight: rem(1.75),
  },
  doneToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rem(0.375),
    paddingBottom: rem(0.25),
  },
});
