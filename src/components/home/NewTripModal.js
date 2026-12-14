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
import { toIsoDate, parseDate, getTripDayDate, getTripLength } from '../../utils/date';
import { AppText } from '../common';
import TripDaySelector from '../common/TripDaySelector';
import ActivityInput, { NEEDS_TIME_MESSAGE, withPendingActivity } from './ActivityInput';
import ChipInput from './ChipInput';
import FormField, { inputStyle } from './FormField';
import PickerField from './PickerField';
import { withPending } from '../../utils/list';

// Bottom-sheet form for planning a new trip. Where each field ends up:
//   trips        -> destination, startDate, endDate
//   itinerary    -> location, time, activities
//   packingLists -> things to bring
export default function NewTripModal(props) {
  if (!props.visible) return null;
  return <TripForm key={props.trip?.id ?? 'new'} {...props} />;
}
function TripForm({ visible, onClose, onSubmit, trip = null }) {
  const insets = useSafeAreaInsets();
  const [destination, setDestination] = useState(trip?.destination ?? '');
  const [location, setLocation] = useState('');
  const [startDate, setStartDate] = useState(() => (trip ? parseDate(trip.startDate) : null)); // Date | null
  const [endDate, setEndDate] = useState(() => (trip ? parseDate(trip.endDate) : null)); // Date | null
  const [packingItems, setPackingItems] = useState([]);
  const [packingText, setPackingText] = useState('');
  const [activities, setActivities] = useState([]);
  const [activityText, setActivityText] = useState('');
  const [activityTime, setActivityTime] = useState(null); // Date | null
  const [activityDay, setActivityDay] = useState(1);
  const [errors, setErrors] = useState({});
  const startIso = startDate ? toIsoDate(startDate) : '';
  const endIso = endDate ? toIsoDate(endDate) : '';
  const activityDate = getTripDayDate(startIso, activityDay);
  const resetForm = () => {
    setDestination('');
    setLocation('');
    setStartDate(null);
    setEndDate(null);
    setPackingItems([]);
    setPackingText('');
    setActivities([]);
    setActivityText('');
    setActivityTime(null);
    setActivityDay(1);
    setErrors({});
  };
  const handleClose = () => {
    resetForm();
    onClose();
  };
  const handleSave = () => {
    const finalPacking = withPending(packingItems, packingText);
    const finalActivities = withPendingActivity(activities, activityText, activityTime);
    const nextErrors = {};
    if (!destination.trim()) nextErrors.destination = 'Enter where you are going.';
    if (!startDate) nextErrors.startDate = 'Pick a start date.';
    if (!endDate) nextErrors.endDate = 'Pick an end date.';
    if (startDate && endDate && toIsoDate(endDate) < toIsoDate(startDate)) {
      nextErrors.endDate = 'End date must be on or after the start date.';
    }
// Text typed but not added yet still needs its own start time
    if (activityText.trim() && !activityTime) nextErrors.activityTime = NEEDS_TIME_MESSAGE;
    if (finalActivities.length > 0 && (!activityDate || activityDate > endIso)) {
      nextErrors.activityDay = 'Choose an activity day within your trip dates.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    try {
      onSubmit({
        destination: destination.trim(),
        location: location.trim(),
        startDate: toIsoDate(startDate),
        endDate: toIsoDate(endDate),
        packingItems: finalPacking,
        activities: finalActivities,
        activityDate,
      });
      resetForm();
    } catch (error) {
      setErrors({
        submit: error.message,
      });
    }
  };
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}
      >
        {/* Tap the dark area above the sheet to close */}
        <Pressable style={styles.dismissArea} onPress={handleClose} accessibilityLabel="Close" />

        <View
          style={[
            styles.sheet,
            {
              paddingBottom: insets.bottom + 12,
            },
          ]}
        >
          {/* Header */}
          <View style={styles.header}>
            <View>
              <AppText variant="heading">{trip ? 'Edit Trip' : 'New Trip'}</AppText>
              <AppText variant="muted">
                {trip ? 'Update your destination and dates' : 'Plan your next trip'}
              </AppText>
            </View>
            <Pressable
              onPress={handleClose}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Close"
            >
              <X size={24} color={colors.ink} strokeWidth={1.75} />
            </Pressable>
          </View>

          {/* Form */}
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: SCREEN_PADDING,
              paddingBottom: 8,
            }}
          >
            <FormField label="Destination" error={errors.destination}>
              <TextInput
                value={destination}
                onChangeText={setDestination}
                accessibilityLabel="Destination"
                style={inputStyle(!!errors.destination)}
              />
            </FormField>

            {!trip && (
              <FormField
                label="Location (optional)"
                hint="Shown on your itinerary. Defaults to the destination."
              >
                <TextInput
                  value={location}
                  onChangeText={setLocation}
                  accessibilityLabel="Location (optional)"
                  style={inputStyle(false)}
                />
              </FormField>
            )}

            <View style={styles.dates}>
              <FormField label="Start date" error={errors.startDate} style={styles.dateField}>
                <PickerField
                  mode="date"
                  value={startDate}
                  onChange={(date) => {
                    setStartDate(date);
                    // Keep the end date valid if it was set before an even later start date
                    if (date && endDate && toIsoDate(endDate) < toIsoDate(date)) setEndDate(null);
                  }}
                  accessibilityLabel="Start date"
                  hasError={!!errors.startDate}
                />
              </FormField>
              <FormField label="End date" error={errors.endDate} style={styles.dateField}>
                <PickerField
                  mode="date"
                  value={endDate}
                  onChange={setEndDate}
                  accessibilityLabel="End date"
                  hasError={!!errors.endDate}
                  minimumDate={startDate ?? undefined}
                />
              </FormField>
            </View>

            {!trip && (
              <>
                <FormField label="Things to bring" hint="Becomes this trip's packing list.">
                  <ChipInput
                    items={packingItems}
                    onChange={setPackingItems}
                    text={packingText}
                    onChangeText={setPackingText}
                    accessibilityLabel="Things to bring"
                  />
                </FormField>

                <FormField label="Activity day" error={errors.activityDay}>
                  <TripDaySelector
                    startDate={startIso}
                    endDate={endIso}
                    value={activityDate}
                    onChange={(date) => {
                      setActivityDay(getTripLength(startIso, date));
                      setErrors((current) => ({
                        ...current,
                        activityDay: undefined,
                      }));
                    }}
                  />
                </FormField>

                <FormField
                  label="Activities"
                  error={errors.activityTime}
                  hint="Each activity has its own start time. Added to the selected day."
                >
                  <ActivityInput
                    items={activities}
                    onChange={setActivities}
                    text={activityText}
                    onChangeText={setActivityText}
                    time={activityTime}
                    onChangeTime={(time) => {
                      setActivityTime(time);
                      setErrors((current) => ({ ...current, activityTime: undefined }));
                    }}
                    onMissingTime={() =>
                      setErrors((current) => ({ ...current, activityTime: NEEDS_TIME_MESSAGE }))
                    }
                    hasTimeError={!!errors.activityTime}
                    accessibilityLabel="Activities"
                  />
                </FormField>
              </>
            )}
            {errors.submit ? (
              <AppText accessibilityRole="alert" style={styles.error}>
                {errors.submit}
              </AppText>
            ) : null}
          </ScrollView>

          {/* Buttons stay visible while the form scrolls */}
          <View style={styles.actions}>
            <Pressable onPress={handleClose} accessibilityRole="button" style={styles.cancelButton}>
              <AppText style={styles.cancelLabel}>Cancel</AppText>
            </Pressable>
            <Pressable onPress={handleSave} accessibilityRole="button" style={styles.saveButton}>
              <AppText style={styles.saveLabel}>Save Trip</AppText>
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
  dates: {
    flexDirection: 'row',
    gap: rem(0.75),
  },
  dateField: {
    flex: 1,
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
