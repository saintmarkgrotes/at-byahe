import { fonts, rem } from '../../constants/typography';
import { useState } from 'react';
import { Modal, Platform, Pressable, View, StyleSheet } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { CalendarDays, Clock } from 'lucide-react-native';
import colors from '../../constants/colors';
import { formatDateLabel, formatTimeLabel, startOfDay } from '../../utils/date';
import { AppText } from '../common';
import { inputStyle } from './FormField';
const ICONS = {
  date: CalendarDays,
  time: Clock,
};
const FORMATTERS = {
  date: formatDateLabel,
  time: formatTimeLabel,
};

// A tappable field that opens the native date or time picker, so nothing is typed by hand.
// Android opens the system dialog and reports its result immediately. iOS has no built-in
// dialog, so this shows the spinner in a small bottom sheet with a Done button.
export default function PickerField({
  mode,
  value,
  onChange,
  accessibilityLabel,
  hasError,
  minimumDate,
  maximumDate,
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value ?? new Date());
  const Icon = ICONS[mode];
  const format = FORMATTERS[mode];

  // The earliest date allowed, at midnight so the same day is still pickable
  // (the start date may carry a time of day like 3:45 PM, which we don't care about here).
  const minDate = minimumDate ? startOfDay(minimumDate) : undefined;

  // Anything earlier than the minimum becomes the minimum. Does nothing when there is no minimum.
  const maxDate = maximumDate ? startOfDay(maximumDate) : undefined;
  const clampToMin = (date) => {
    const day = mode === 'date' ? startOfDay(date) : date;
    return minDate && day < minDate ? minDate : maxDate && day > maxDate ? maxDate : day;
  };
  const openPicker = () => {
    // Without clamping, an empty end date would open on today, even if the trip starts next month
    setDraft(clampToMin(value ?? new Date()));
    setOpen(true);
  };

  // Android: the dialog closes itself and calls onValueChange once, with the picked value.
  // onDismiss fires instead if the user backed out without choosing one.
  const handleValueChangeAndroid = (event, selected) => {
    setOpen(false);
    if (selected) onChange(clampToMin(selected));
  };
  const handleDismissAndroid = () => setOpen(false);

  // iOS: the spinner fires onValueChange continuously as it's scrolled; only "Done" commits it.
  const handleValueChangeIOS = (event, selected) => selected && setDraft(clampToMin(selected));
  const confirmIOS = () => {
    onChange(clampToMin(draft));
    setOpen(false);
  };
  return (
    <>
      <Pressable
        onPress={openPicker}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityValue={{
          text: value ? format(value) : 'Not selected',
        }}
        style={[inputStyle(hasError), styles.field]}
      >
        <AppText style={styles.value}>{value ? format(value) : ''}</AppText>
        <Icon size={18} color={colors.brand[600]} strokeWidth={1.75} />
      </Pressable>

      {open && Platform.OS === 'android' ? (
        <DateTimePicker
          value={draft}
          mode={mode}
          display="default"
          minimumDate={minDate}
          maximumDate={maxDate}
          onValueChange={handleValueChangeAndroid}
          onDismiss={handleDismissAndroid}
        />
      ) : null}

      {Platform.OS === 'ios' ? (
        <Modal
          visible={open}
          transparent
          animationType="fade"
          onRequestClose={() => setOpen(false)}
        >
          <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
            {/* Stop the tap-to-close from firing when the sheet itself is tapped */}
            <Pressable style={styles.sheet} onPress={() => {}}>
              <View style={styles.toolbar}>
                <Pressable onPress={confirmIOS} hitSlop={8} accessibilityRole="button">
                  <AppText style={styles.doneLabel}>Done</AppText>
                </Pressable>
              </View>
              <DateTimePicker
                value={draft}
                mode={mode}
                display="spinner"
                minimumDate={minDate}
                maximumDate={maxDate}
                onValueChange={handleValueChangeIOS}
                style={{
                  height: 200,
                }}
              />
            </Pressable>
          </Pressable>
        </Modal>
      ) : null}
    </>
  );
}
const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  value: {
    fontFamily: fonts.regular,
    fontSize: rem(1),
    lineHeight: rem(1.5),
    color: colors.ink,
  },
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: '#FFFFFF',
    paddingBottom: rem(1.5),
  },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: rem(1),
    paddingTop: rem(0.75),
  },
  doneLabel: {
    fontFamily: fonts.semibold,
    fontSize: rem(1),
    lineHeight: rem(1.5),
    color: colors.brand[600],
  },
});
