import { fonts, rem } from '../../constants/typography';
import colors from '../../constants/colors';
import { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet } from 'react-native';
import AppText from './AppText';
import {
  formatDateLabel,
  getDayLabel,
  getTripDayDate,
  getTripLength,
  isValidIsoDate,
  parseDate,
} from '../../utils/date';
export default function TripDaySelector({ startDate, endDate, value, onChange }) {
  const days = useMemo(() => {
    if (!isValidIsoDate(startDate) || !isValidIsoDate(endDate) || endDate < startDate) return [];
    return Array.from(
      {
        length: getTripLength(startDate, endDate),
      },
      (_, i) => getTripDayDate(startDate, i + 1)
    );
  }, [startDate, endDate]);
  if (!days.length)
    return <AppText variant="caption">Choose your trip dates to select an activity day.</AppText>;
  return (
    <FlatList
      key={`${startDate}-${endDate}`}
      horizontal
      data={days}
      extraData={value}
      keyExtractor={(date) => date}
      keyboardShouldPersistTaps="handled"
      initialScrollIndex={Math.max(0, days.indexOf(value))}
      getItemLayout={(_, index) => ({
        length: 144,
        offset: 144 * index,
        index,
      })}
      renderItem={({ item: date }) => {
        const selected = date === value;
        return (
          <Pressable
            accessibilityRole="radio"
            accessibilityLabel={`${getDayLabel(startDate, date)}, ${formatDateLabel(parseDate(date))}`}
            accessibilityState={{
              checked: selected,
            }}
            onPress={() => onChange(date)}
            style={[styles.day, selected ? styles.selectedDay : styles.unselectedDay]}
          >
            <AppText style={[styles.label, selected && styles.selectedLabel]}>
              {getDayLabel(startDate, date)}
            </AppText>
            <AppText variant="caption" style={[styles.date, selected && styles.selectedDate]}>
              {formatDateLabel(parseDate(date))}
            </AppText>
          </Pressable>
        );
      }}
    />
  );
}
const styles = StyleSheet.create({
  day: {
    borderRadius: rem(1),
    borderWidth: 1,
    paddingHorizontal: rem(0.75),
    paddingVertical: rem(0.75),
    width: 136,
    marginRight: 8,
  },
  selectedDay: {
    borderColor: colors.brand[600],
    backgroundColor: colors.brand[600],
  },
  unselectedDay: {
    borderColor: colors.brand[100],
    backgroundColor: colors.brand[50],
  },
  label: {
    fontFamily: fonts.semibold,
  },
  selectedLabel: {
    color: '#FFFFFF',
  },
  date: {
    marginTop: rem(0.25),
  },
  selectedDate: {
    color: '#FFFFFF',
  },
});
