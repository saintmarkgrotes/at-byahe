import { fonts, rem } from '../../constants/typography';
import { Pressable, TextInput, View, StyleSheet } from 'react-native';
import { Plus, X } from 'lucide-react-native';
import colors from '../../constants/colors';
import { formatTimeLabel } from '../../utils/date';
import { AppText } from '../common';
import { inputStyle } from './FormField';
import PickerField from './PickerField';

export const NEEDS_TIME_MESSAGE = 'Pick a start time for this activity.';
const sameActivity = (a, b) =>
  a.title.toLowerCase() === b.title.toLowerCase() && a.time === b.time;

// Adds the activity still sitting in the box (not yet "Added") when saving.
// It is only included once it has a start time; the caller reports the missing time.
export const withPendingActivity = (items, text, time) => {
  const title = text.trim();
  if (!title || !time) return items;
  const next = { title, time: formatTimeLabel(time) };
  return items.some((item) => sameActivity(item, next)) ? items : [...items, next];
};

// Type an activity, choose its own start time, press Add. Each activity is a removable row.
// The parent owns the list (`items`, as { title, time }) plus the box text and chosen time.
export default function ActivityInput({
  items,
  onChange,
  text,
  onChangeText,
  time,
  onChangeTime,
  onMissingTime,
  hasTimeError,
  accessibilityLabel,
}) {
  const addItem = () => {
    if (!text.trim()) return;
    if (!time) {
      onMissingTime();
      return;
    }
    onChange(withPendingActivity(items, text, time));
    onChangeText('');
    onChangeTime(null);
  };
  const removeItem = (index) => onChange(items.filter((_, i) => i !== index));
  return (
    <View>
      <View style={styles.inputRow}>
        <TextInput
          value={text}
          onChangeText={onChangeText}
          onSubmitEditing={addItem}
          submitBehavior="submit"
          returnKeyType="done"
          accessibilityLabel={accessibilityLabel}
          style={[styles.input, inputStyle(false)]}
        />
        <Pressable
          onPress={addItem}
          accessibilityRole="button"
          accessibilityLabel="Add"
          style={styles.addButton}
        >
          <Plus size={20} color="#FFFFFF" strokeWidth={2} />
        </Pressable>
      </View>
      <AppText variant="caption" style={styles.timeLabel}>
        Start time for this activity
      </AppText>
      <PickerField
        mode="time"
        value={time}
        onChange={onChangeTime}
        accessibilityLabel="Activity start time"
        hasError={hasTimeError}
      />

      {items.length > 0 && (
        <View style={styles.list}>
          {items.map((item, index) => (
            <View key={`${item.time}-${item.title}-${index}`} style={styles.row}>
              <AppText style={styles.rowTime}>{item.time}</AppText>
              <AppText style={styles.rowTitle} numberOfLines={2}>
                {item.title}
              </AppText>
              <Pressable
                onPress={() => removeItem(index)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={`Remove ${item.title}`}
              >
                <X size={14} color={colors.brand[600]} strokeWidth={2} />
              </Pressable>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  inputRow: {
    flexDirection: 'row',
    gap: rem(0.5),
  },
  input: {
    flex: 1,
  },
  addButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: rem(1),
    backgroundColor: colors.brand[500],
    paddingHorizontal: rem(1),
  },
  timeLabel: {
    marginTop: rem(0.75),
    marginBottom: rem(0.375),
  },
  list: {
    marginTop: rem(0.75),
    gap: rem(0.5),
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rem(0.75),
    borderRadius: rem(1),
    backgroundColor: colors.brand[100],
    paddingVertical: rem(0.5),
    paddingHorizontal: rem(0.75),
  },
  rowTime: {
    fontFamily: fonts.semibold,
    fontSize: rem(0.875),
    lineHeight: rem(1.25),
    color: colors.brand[700],
  },
  rowTitle: {
    flex: 1,
    fontSize: rem(0.875),
    lineHeight: rem(1.25),
    color: colors.brand[700],
  },
});