import { fonts, rem } from '../../constants/typography';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  View,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import colors from '../../constants/colors';
import { SCREEN_PADDING } from '../../constants/layout';
import { formatTimeLabel, parseTimeLabel, parseDate, toIsoDate } from '../../utils/date';
import { withPending } from '../../utils/list';
import { AppText } from '../common';
import TripDaySelector from '../common/TripDaySelector';
import ChipInput from '../home/ChipInput';
import FormField, { inputStyle } from '../home/FormField';
import PickerField from '../home/PickerField';

// One bottom sheet that edits every plan on a day at once.
// Open when `entries` is a non-empty array, closed when it is null.
//   onSave({ date, updates: [{ id, form }], removedIds: [id] })
export default function EditDayModal(props) {
  if (!props.entries?.length) return null;
  return <DayForm key={props.entries.map((e) => e.id).join('|')} {...props} />;
}
function DayForm({ entries, trip, onClose, onSave }) {
  const insets = useSafeAreaInsets();
  const [date, setDate] = useState(() => parseDate(entries[0].date));
  const [blocks, setBlocks] = useState(() =>
    entries.map((entry) => ({
      id: entry.id,
      time: parseTimeLabel(entry.time),
      location: entry.location,
      activities: entry.activities.map((activity) => activity.title),
      text: '',
      removed: false,
    }))
  );
  const [errors, setErrors] = useState({});
  const patch = (id, changes) =>
    setBlocks((current) => current.map((b) => (b.id === id ? { ...b, ...changes } : b)));
  const handleSave = () => {
    const kept = blocks
      .filter((b) => !b.removed)
      .map((b) => ({ ...b, activities: withPending(b.activities, b.text) }));
    const nextErrors = {};
    if (!date || toIsoDate(date) < trip.startDate || toIsoDate(date) > trip.endDate)
      nextErrors.date = 'Choose a date within this trip.';
    if (kept.length === 0)
      nextErrors.submit = 'Keep at least one plan. To remove the whole day, use Delete.';
    kept.forEach((b) => {
      if (!b.time) nextErrors[`time-${b.id}`] = 'Pick a start time.';
      if (b.activities.length === 0) nextErrors[`activities-${b.id}`] = 'Add at least one activity.';
    });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    try {
      onSave({
        date: toIsoDate(date),
        updates: kept.map((b) => ({
          id: b.id,
          form: {
            date: toIsoDate(date),
            time: formatTimeLabel(b.time),
            location: b.location.trim() || trip.destination,
            activities: b.activities,
          },
        })),
        removedIds: blocks.filter((b) => b.removed).map((b) => b.id),
      });
    } catch (error) {
      setErrors({ submit: error.message });
    }
  };
  const visible = blocks.filter((b) => !b.removed);
  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}
      >
        <Pressable style={styles.dismissArea} onPress={onClose} accessibilityLabel="Close" />

        <View style={[styles.sheet, { paddingBottom: insets.bottom + 12 }]}>
          <View style={styles.header}>
            <View>
              <AppText variant="heading">Edit Day</AppText>
              <AppText variant="muted">Change the day and every plan on it</AppText>
            </View>
            <Pressable
              onPress={onClose}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Close"
            >
              <X size={24} color={colors.ink} strokeWidth={1.75} />
            </Pressable>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: SCREEN_PADDING, paddingBottom: 8 }}
          >
            <FormField label="Activity day" error={errors.date}>
              <TripDaySelector
                startDate={trip.startDate}
                endDate={trip.endDate}
                value={date ? toIsoDate(date) : ''}
                onChange={(iso) => {
                  setDate(parseDate(iso));
                  setErrors((current) => ({ ...current, date: undefined }));
                }}
              />
            </FormField>

            {visible.map((block, index) => (
              <View key={block.id} style={styles.block}>
                <View style={styles.blockHeader}>
                  <AppText variant="subheading">Plan {index + 1}</AppText>
                  {visible.length > 1 ? (
                    <Pressable
                      onPress={() => patch(block.id, { removed: true })}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel={`Remove plan ${index + 1}`}
                    >
                      <AppText style={styles.removeLabel}>Remove</AppText>
                    </Pressable>
                  ) : null}
                </View>
                <FormField label="Start time" error={errors[`time-${block.id}`]}>
                  <PickerField
                    mode="time"
                    value={block.time}
                    onChange={(time) => patch(block.id, { time })}
                    accessibilityLabel={`Start time for plan ${index + 1}`}
                    hasError={!!errors[`time-${block.id}`]}
                  />
                </FormField>
                <FormField label="Location" hint="Defaults to the destination if left empty.">
                  <TextInput
                    value={block.location}
                    onChangeText={(location) => patch(block.id, { location })}
                    accessibilityLabel={`Location for plan ${index + 1}`}
                    style={inputStyle(false)}
                  />
                </FormField>
                <FormField label="Activities" error={errors[`activities-${block.id}`]}>
                  <ChipInput
                    items={block.activities}
                    onChange={(activities) => patch(block.id, { activities })}
                    text={block.text}
                    onChangeText={(text) => patch(block.id, { text })}
                    accessibilityLabel={`Activities for plan ${index + 1}`}
                  />
                </FormField>
              </View>
            ))}
            {errors.submit ? (
              <AppText accessibilityRole="alert" style={styles.error}>
                {errors.submit}
              </AppText>
            ) : null}
          </ScrollView>

          <View style={styles.actions}>
            <Pressable onPress={onClose} accessibilityRole="button" style={styles.cancelButton}>
              <AppText style={styles.cancelLabel}>Cancel</AppText>
            </Pressable>
            <Pressable onPress={handleSave} accessibilityRole="button" style={styles.saveButton}>
              <AppText style={styles.saveLabel}>Save Changes</AppText>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  dismissArea: {
    flex: 1,
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: '#FFFFFF',
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingTop: rem(1.5),
    paddingHorizontal: SCREEN_PADDING,
  },
  block: {
    marginTop: rem(1),
    paddingTop: rem(1),
    borderTopWidth: 1,
    borderTopColor: colors.brand[100],
  },
  blockHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  removeLabel: {
    fontFamily: fonts.semibold,
    color: '#B91C1C',
  },
  error: {
    marginTop: rem(1),
    color: '#DC2626',
  },
  actions: {
    flexDirection: 'row',
    gap: rem(0.75),
    paddingTop: rem(0.75),
    paddingHorizontal: SCREEN_PADDING,
  },
  cancelButton: {
    flex: 1,
    alignItems: 'center',
    borderRadius: 9999,
    backgroundColor: '#E5E7EB',
    paddingVertical: rem(0.875),
  },
  cancelLabel: {
    fontFamily: fonts.semibold,
    fontSize: rem(1),
    lineHeight: rem(1.5),
    color: colors.muted,
  },
  saveButton: {
    flex: 1,
    alignItems: 'center',
    borderRadius: 9999,
    backgroundColor: colors.brand[500],
    paddingVertical: rem(0.875),
  },
  saveLabel: {
    fontFamily: fonts.semibold,
    fontSize: rem(1),
    lineHeight: rem(1.5),
    color: '#FFFFFF',
  },
});