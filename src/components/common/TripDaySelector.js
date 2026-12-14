import { fonts, rem } from '../../constants/typography';
import colors from '../../constants/colors';
import { useEffect, useMemo, useRef } from 'react';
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
export default function TripDaySelector({ startDate, endDate, value, onChange, includeAll = false }) {
  const list = useRef(null);
  const days = useMemo(() => {
    if (!isValidIsoDate(startDate) || !isValidIsoDate(endDate) || endDate < startDate) return [];
    const dates = Array.from(
      {
        length: getTripLength(startDate, endDate),
      },
      (_, i) => getTripDayDate(startDate, i + 1)
    );
    return includeAll ? [null, ...dates] : dates;
  }, [startDate, endDate, includeAll]);
  const selectedIndex = Math.max(0, days.indexOf(value));
  useEffect(() => {
    if (includeAll && days.length)
      list.current?.scrollToIndex({ index: selectedIndex, viewPosition: 0.5 });
  }, [includeAll, days, selectedIndex]);
  if (!days.length)
    return <AppText variant="caption">Choose your trip dates to select an activity day.</AppText>;
  return (
    <FlatList
      ref={list}
      key={`${startDate}-${endDate}`}
      horizontal
      data={days}
      extraData={value}
      keyExtractor={(date) => date ?? 'all'}
      keyboardShouldPersistTaps="handled"
      initialScrollIndex={selectedIndex}
      getItemLayout={(_, index) => ({
        length: 144,
        offset: 144 * index,
        index,
      })}
      renderItem={({ item: date }) => {
        const selected = date === value;
        const label = date ? getDayLabel(startDate, date) : 'All days';
        const dateLabel = date ? formatDateLabel(parseDate(date)) : '';
        return (
          <Pressable
            accessibilityRole="radio"
            accessibilityLabel={date ? `${label}, ${dateLabel}` : label}
            accessibilityState={{
              checked: selected,
            }}
            onPress={() => onChange(date)}
            style={[styles.day, selected ? styles.selectedDay : styles.unselectedDay]}
          >
            <AppText style={[styles.label, selected && styles.selectedLabel]}>
              {label}
            </AppText>
            {date && (
              <AppText variant="caption" style={[styles.date, selected && styles.selectedDate]}>
                {dateLabel}
              </AppText>
            )}
          </Pressable>
        );
      }}
    />
  );
}
const styles = StyleSheet.create({
  day: {
    justifyContent: 'center',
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
