import { fonts, rem } from '../../constants/typography';
import colors from '../../constants/colors';
import { View, StyleSheet } from 'react-native';
import { getWeekDays, isSameDay, isWithinRange } from '../../utils/date';
import { AppText, Card } from '../common';
const LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

// Current week at a glance. Today is filled, days inside `tripRange` are tinted.
export default function CalendarCard({ today, tripRange, style }) {
  const days = getWeekDays(today);
  return (
    <Card style={[styles.card, style]}>
      {days.map((day) => {
        const isToday = isSameDay(day, today);
        const inTrip = tripRange && isWithinRange(day, tripRange.start, tripRange.end);
        return (
          <View key={day.toISOString()} style={styles.day}>
            <AppText variant="caption" style={styles.weekday}>
              {LETTERS[day.getDay()]}
            </AppText>
            <View
              style={[styles.date, isToday && styles.today, !isToday && inTrip && styles.tripDate]}
            >
              <AppText
                style={[
                  styles.dateLabel,
                  isToday
                    ? styles.todayLabel
                    : inTrip
                      ? styles.tripDateLabel
                      : styles.defaultDateLabel,
                ]}
              >
                {day.getDate()}
              </AppText>
            </View>
          </View>
        );
      })}
    </Card>
  );
}
const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: rem(0.5),
    paddingVertical: rem(0.75),
  },
  day: {
    alignItems: 'center',
    gap: rem(0.375),
  },
  weekday: {
    fontSize: 11,
    lineHeight: undefined,
  },
  date: {
    height: rem(1.75),
    width: rem(1.75),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 9999,
  },
  today: {
    backgroundColor: colors.brand[500],
  },
  tripDate: {
    backgroundColor: colors.brand[100],
  },
  dateLabel: {
    fontFamily: fonts.semibold,
    fontSize: rem(0.75),
    lineHeight: rem(1),
  },
  todayLabel: {
    color: '#FFFFFF',
  },
  tripDateLabel: {
    color: colors.brand[600],
  },
  defaultDateLabel: {
    color: colors.ink,
  },
});
