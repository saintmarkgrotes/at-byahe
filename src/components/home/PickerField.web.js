import { createElement } from 'react';
import { StyleSheet } from 'react-native';
import { fonts, rem } from '../../constants/typography';
import { isValidIsoDate, parseDate, toIsoDate } from '../../utils/date';
export default function PickerField({
  mode,
  value,
  onChange,
  accessibilityLabel,
  hasError,
  minimumDate,
  maximumDate,
}) {
  const formatted = !value
    ? ''
    : mode === 'date'
      ? toIsoDate(value)
      : `${String(value.getHours()).padStart(2, '0')}:${String(value.getMinutes()).padStart(2, '0')}`;
  return createElement('input', {
    type: mode,
    value: formatted,
    'aria-label': accessibilityLabel,
    'aria-invalid': !!hasError,
    min: mode === 'date' && minimumDate ? toIsoDate(minimumDate) : undefined,
    max: mode === 'date' && maximumDate ? toIsoDate(maximumDate) : undefined,
    onChange: (event) => {
      const input = event.target.value;
      if (!input) {
        onChange(null);
        return;
      }
      if (!event.target.validity.valid) return;
      if (mode === 'date') {
        if (isValidIsoDate(input)) onChange(parseDate(input));
      } else {
        const [hours, minutes] = input.split(':').map(Number);
        if (hours >= 0 && hours < 24 && minutes >= 0 && minutes < 60) {
          const date = new Date();
          date.setHours(hours, minutes, 0, 0);
          onChange(date);
        }
      }
    },
    style: StyleSheet.flatten([styles.input, hasError && styles.error]),
  });
}

const styles = StyleSheet.create({
  input: {
    boxSizing: 'border-box',
    width: '100%',
    minWidth: 0,
    minHeight: 48,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: '#D1D5DB',
    backgroundColor: 'white',
    color: '#163329',
    fontFamily: fonts.regular,
    fontSize: rem(1),
  },
  error: { borderColor: '#DC2626' },
});
