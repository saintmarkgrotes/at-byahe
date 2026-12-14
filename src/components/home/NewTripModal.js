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
import { X } from 'lucide-react-native';
import colors from '../../constants/colors';
import { SCREEN_PADDING } from '../../constants/layout';
import { toIsoDate, parseDate } from '../../utils/date';
import { AppText } from '../common';
import ChipInput from './ChipInput';
import FormField, { inputStyle } from './FormField';
import PickerField from './PickerField';
import TripActivityFields, { useTripActivities } from './TripActivityFields';
import styles from './newTripModalStyles';
import { withPending } from '../../utils/list';

// Bottom-sheet form for planning a new trip. Where each field ends up:
//   trips        -> destination, startDate, endDate
//   itinerary    -> day, location, time, activities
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
  const [errors, setErrors] = useState({});
  const startIso = startDate ? toIsoDate(startDate) : '';
  const endIso = endDate ? toIsoDate(endDate) : '';
  const activities = useTripActivities(startIso, endIso);
  const resetForm = () => {
    setDestination('');
    setLocation('');
    setStartDate(null);
    setEndDate(null);
    setPackingItems([]);
    setPackingText('');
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
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    const finalActivities = trip ? [] : activities.prepareActivities();
    if (!finalActivities) return;
    try {
      onSubmit({
        destination: destination.trim(),
        location: location.trim(),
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

        <View style={styles.sheet}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerText}>
              <AppText accessibilityRole="header" style={styles.title}>
                {trip ? 'Edit Trip' : 'New Trip'}
              </AppText>
              <AppText variant="muted" style={styles.subtitle}>
                {trip ? 'Update your destination and dates' : 'Plan your next trip'}
              </AppText>
            </View>
            <Pressable
              onPress={handleClose}
              accessibilityRole="button"
              accessibilityLabel="Close"
              style={({ pressed, hovered, focused }) => [
                styles.closeButton,
                (pressed || hovered) && styles.secondaryActive,
                focused && styles.focus,
              ]}
            >
              <X size={20} color={colors.brand[700]} strokeWidth={1.75} />
            </Pressable>
          </View>

          {/* Form */}
          <ScrollView
            keyboardShouldPersistTaps="handled"
            style={styles.scroll}
            contentContainerStyle={styles.form}
          >
            <AppText accessibilityRole="header" style={styles.sectionTitle}>
              Trip details
            </AppText>
            <FormField label="Destination" error={errors.destination} style={styles.firstField}>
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
                <View style={styles.dividedSection}>
                  <AppText accessibilityRole="header" style={styles.sectionTitle}>
                    Itinerary
                  </AppText>
                  <TripActivityFields startDate={startIso} endDate={endIso} activities={activities} />
                </View>

                <View style={styles.dividedSection}>
                  <AppText accessibilityRole="header" style={styles.sectionTitle}>
                    Packing list
                  </AppText>
                  <FormField label="Things to bring" style={styles.firstField}>
                    <ChipInput
                      items={packingItems}
                      onChange={setPackingItems}
                      text={packingText}
                      onChangeText={setPackingText}
                      accessibilityLabel="Things to bring"
                    />
                  </FormField>
                </View>
                <FormField label="Things to bring" hint="Becomes this trip's packing list.">
                  <ChipInput
                    items={packingItems}
                    onChange={setPackingItems}
                    text={packingText}
                    onChangeText={setPackingText}
                    accessibilityLabel="Things to bring"
                  />
                </FormField>

                <TripActivityFields startDate={startIso} endDate={endIso} activities={activities} />
              </>
            )}
            {errors.submit ? (
              <AppText accessibilityRole="alert" style={styles.error}>
                {errors.submit}
              </AppText>
            ) : null}
          </ScrollView>

          {/* Buttons stay visible while the form scrolls */}
          <View style={[styles.actions, { paddingBottom: Math.max(insets.bottom, 12) }]}>
            <Pressable
              onPress={handleClose}
              accessibilityRole="button"
              style={({ pressed, hovered, focused }) => [
                styles.action,
                styles.cancelButton,
                (pressed || hovered) && styles.secondaryActive,
                focused && styles.focus,
              ]}
            >
              <AppText style={styles.actionLabel}>Cancel</AppText>
            </Pressable>
            <Pressable
              onPress={handleSave}
              accessibilityRole="button"
              style={({ pressed, hovered, focused }) => [
                styles.action,
                styles.saveButton,
                (pressed || hovered) && styles.primaryActive,
                focused && styles.focus,
              ]}
            >
              <AppText style={[styles.actionLabel, styles.saveLabel]}>Save Trip</AppText>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
