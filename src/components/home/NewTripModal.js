import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronDown, ChevronUp, X } from 'lucide-react-native';
import colors from '../../constants/colors';
import { toIsoDate, parseDate } from '../../utils/date';
import { AppText } from '../common';
import TripDaySelector from '../common/TripDaySelector';
import ActivityInput from './ActivityInput';
import { withPendingActivity } from '../../utils/activities';
import ChipInput from './ChipInput';
import FormField, { inputStyle } from './FormField';
import PickerField from './PickerField';
import TripActivityFields, { useTripActivities } from './TripActivityFields';
import { withPending } from '../../utils/list';
import styles from './newTripModalStyles';

// Bottom-sheet form for planning a new trip. Where each field ends up:
//   trips        -> destination, startDate, endDate
//   itinerary    -> day, time, activities (location defaults to the destination)
//   packingLists -> things to bring
export default function NewTripModal(props) {
  if (!props.visible) return null;
  return <TripForm key={props.trip?.id ?? 'new'} {...props} />;
}
function TripForm({ visible, onClose, onSubmit, trip = null }) {
  const insets = useSafeAreaInsets();
  const [destination, setDestination] = useState(trip?.destination ?? '');
  const [startDate, setStartDate] = useState(() => (trip ? parseDate(trip.startDate) : null)); // Date | null
  const [endDate, setEndDate] = useState(() => (trip ? parseDate(trip.endDate) : null)); // Date | null
  const [packingItems, setPackingItems] = useState([]);
  const [packingText, setPackingText] = useState('');
  const [activitiesOpen, setActivitiesOpen] = useState(false);
  const [packingOpen, setPackingOpen] = useState(false);
  const [errors, setErrors] = useState({});
  const startIso = startDate ? toIsoDate(startDate) : '';
  const endIso = endDate ? toIsoDate(endDate) : '';
  const activities = useTripActivities(startIso, endIso);
  const resetForm = () => {
    setDestination('');
    setStartDate(null);
    setEndDate(null);
    setPackingItems([]);
    setPackingText('');
    setActivitiesOpen(false);
    setPackingOpen(false);
    activities.reset();
    setErrors({});
  };
  const handleClose = () => {
    resetForm();
    onClose();
  };
  const handleSave = () => {
    const finalPacking = withPending(packingItems, packingText);
    const nextErrors = {};
    if (!destination.trim()) nextErrors.destination = 'Enter where you are going.';
    if (!startDate) nextErrors.startDate = 'Pick a start date.';
    if (!endDate) nextErrors.endDate = 'Pick an end date.';
    if (startDate && endDate && endIso < startIso) {
      nextErrors.endDate = 'End date must be on or after the start date.';
    }
    if (!trip && (!activityDate || activityDate > endIso)) {
      nextErrors.activityDay = 'Choose an activity day within your trip dates.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    const finalActivities = trip ? [] : activities.prepareActivities();
    if (!finalActivities) {
      // Reveal the activity error if the user folded the section before saving.
      setActivitiesOpen(true);
      return;
    }
    try {
      onSubmit({
        destination: destination.trim(),
        startDate: startIso,
        endDate: endIso,
        packingItems: finalPacking,
        activities: finalActivities,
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
            <View style={styles.headerText}>
              <AppText accessibilityRole="header" style={styles.title}>
                {trip ? 'Edit Trip' : 'New Trip'}
              </AppText>
            </View>
            <Pressable
              onPress={handleClose}
              accessibilityRole="button"
              accessibilityLabel="Close"
              style={({ pressed, hovered, focused }) => [
                styles.closeButton,
                (pressed || hovered) && styles.secondaryActive,
                focused && styles.focused,
              ]}
            >
              <X size={24} color={colors.ink} strokeWidth={1.75} />
            </Pressable>
          </View>

          {/* Form */}
          <ScrollView
            keyboardShouldPersistTaps="handled"
            style={styles.scroll}
            contentContainerStyle={styles.form}
          >
            <FormField label="Destination" error={errors.destination} style={styles.firstField}>
              <TextInput
                value={destination}
                onChangeText={setDestination}
                accessibilityLabel="Destination"
                style={inputStyle(!!errors.destination)}
              />
            </FormField>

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
                  hint="Leave blank for an Untitled activity at 6:00 AM on the selected day. Missing start times default to 6:00 AM."
                >
                  <ActivityInput
                    items={activities}
                    onChange={setActivities}
                    text={activityText}
                    onChangeText={setActivityText}
                    time={activityTime}
                    onChangeTime={setActivityTime}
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
            <Pressable
              onPress={handleClose}
              accessibilityRole="button"
              style={({ pressed, hovered, focused }) => [
                styles.action,
                styles.cancelButton,
                (pressed || hovered) && styles.secondaryActive,
                focused && styles.focused,
              ]}
            >
              <AppText style={styles.cancelLabel}>Cancel</AppText>
            </Pressable>
            <Pressable
              onPress={handleSave}
              accessibilityRole="button"
              style={({ pressed, hovered, focused }) => [
                styles.action,
                styles.saveButton,
                (pressed || hovered) && styles.saveActive,
                focused && styles.focused,
              ]}
            >
              <AppText style={styles.saveLabel}>Save Trip</AppText>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
function OptionalSection({ title, expanded, onPress, children }) {
  const Chevron = expanded ? ChevronUp : ChevronDown;
  return (
    <View style={styles.optionalSection}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={onPress}
        style={({ pressed, hovered, focused }) => [
          styles.optionalToggle,
          (pressed || hovered) && styles.secondaryActive,
          focused && styles.focused,
        ]}
      >
        <AppText style={styles.optionalLabel}>{title}</AppText>
        <Chevron size={20} color={colors.brand[700]} aria-hidden />
      </Pressable>
      {expanded ? <View style={styles.optionalContent}>{children}</View> : null}
    </View>
  );
}
