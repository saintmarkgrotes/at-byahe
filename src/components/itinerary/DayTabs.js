import { fonts, rem } from '../../constants/typography';
import { FlatList, Pressable, View, StyleSheet } from 'react-native';
import colors from '../../constants/colors';
import { SCREEN_PADDING } from '../../constants/layout';
import { getDayLabel, parseDate } from '../../utils/date';
import { AppText } from '../common';

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const ITEM_WIDTH = 124;
const ITEM_GAP = 8;

// Horizontal row of day cards: a mini calendar, "Day N" and the weekday.
// `days` is a list of ISO dates (Day 1 ... Day n); the selected one is highlighted.
export default function DayTabs({ days, startDate, value, onChange }) {
  return (
    <FlatList
      horizontal
      data={days}
      extraData={value}
      keyExtractor={(date) => date}
      showsHorizontalScrollIndicator={false}
      style={styles.list}
      contentContainerStyle={styles.content}
      initialScrollIndex={Math.max(0, days.indexOf(value))}
      getItemLayout={(_, index) => ({
        length: ITEM_WIDTH + ITEM_GAP,
        offset: (ITEM_WIDTH + ITEM_GAP) * index,
        index,
      })}
      renderItem={({ item: iso }) => {
        const selected = iso === value;
        const date = parseDate(iso);
        return (
          <Pressable
            onPress={() => onChange(iso)}
            accessibilityRole="tab"
            accessibilityLabel={`${getDayLabel(startDate, iso)}, ${WEEKDAYS[date.getDay()]} ${MONTHS[date.getMonth()]} ${date.getDate()}`}
            accessibilityState={{ selected }}
            style={[styles.day, selected ? styles.selectedDay : styles.unselectedDay]}
          >
            <View style={styles.calendar}>
              <View style={styles.calendarTop}>
                <AppText style={styles.month}>{MONTHS[date.getMonth()]}</AppText>
              </View>
              <AppText style={styles.dayNumber}>{date.getDate()}</AppText>
            </View>

            <View style={styles.text}>
              <AppText style={[styles.dayLabel, selected && styles.selectedText]}>
                {getDayLabel(startDate, iso)}
              </AppText>
              <AppText style={[styles.weekday, selected && styles.selectedSubtext]}>
                {WEEKDAYS[date.getDay()]}
              </AppText>
            </View>
          </Pressable>
        );
      }}
    />
  );
}
const styles = StyleSheet.create({
  // Let the row bleed to the screen edges while the first card lines up with the content
  list: {
    marginHorizontal: -SCREEN_PADDING,
    marginTop: rem(1.25),
    flexGrow: 0,
  },
  content: {
    paddingHorizontal: SCREEN_PADDING,
  },
  day: {
    width: ITEM_WIDTH,
    marginRight: ITEM_GAP,
    flexDirection: 'row',
    alignItems: 'center',
    gap: rem(0.5),
    borderRadius: 16,
    padding: rem(0.5),
  },
  selectedDay: {
    backgroundColor: colors.brand[500],
  },
  unselectedDay: {
    backgroundColor: '#F3F4F6',
  },
  calendar: {
    width: 36,
    height: 42,
    overflow: 'hidden',
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
  },
  calendarTop: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: 2,
    backgroundColor: colors.brand[100],
  },
  month: {
    fontFamily: fonts.semibold,
    fontSize: 9,
    lineHeight: 12,
    color: colors.brand[600],
  },
  dayNumber: {
    fontFamily: fonts.semibold,
    fontSize: 17,
    lineHeight: 24,
    color: colors.ink,
  },
  text: {
    flexShrink: 1,
  },
  dayLabel: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    lineHeight: 18,
    color: colors.ink,
  },
  weekday: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 16,
    color: colors.muted,
  },
  selectedText: {
    color: '#FFFFFF',
  },
  selectedSubtext: {
    color: 'rgba(255, 255, 255, 0.8)',
  },
});
