import { fonts, rem } from '../constants/typography';
import colors from '../constants/colors';
import { useState } from 'react';
import { ScrollView, TextInput, View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton, AppText, EmptyState } from '../components/common';
import TripSelector from '../components/common/TripSelector';
import {
  DayTabs,
  DayHeader,
  EditDayModal,
  EditEntryModal,
  ItineraryCard,
  ItineraryHeader,
  SegmentTabs,
} from '../components/itinerary';
import NewTripModal from '../components/home/NewTripModal';
import { SCREEN_PADDING, TAB_BAR_HEIGHT } from '../constants/layout';
import { useTrips } from '../context/TripsContext';
import { formatFullDate, getDayLabel, getTripLength, getTripDayDate, toIsoDate } from '../utils/date';
import { confirmDelete } from '../utils/confirm';
const TABS = ['Itinerary', 'Notes'];
export default function ItineraryScreen() {
  return <TripItinerary />;
}
function TripItinerary() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const {
    selectedTrip: trip,
    itinerary,
    doneDatesByTrip,
    toggleActivity,
    toggleDayDone,
    deleteEntry,
    updateEntry,
    addEntry,
    updateTrip,
    deleteTrip,
    updateNotes,
    saving,
    saveError,
  } = useTrips();
  const [activeTab, setActiveTab] = useState('Itinerary');
  const [editingEntry, setEditingEntry] = useState(null);
  const [editingTrip, setEditingTrip] = useState(false);
  const [editingDay, setEditingDay] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [previousTripId, setPreviousTripId] = useState(trip?.id);

  // Reset trip-specific controls without remounting the trip selector or its scroll view.
  if (previousTripId !== trip?.id) {
    setPreviousTripId(trip?.id);
    setActiveTab('Itinerary');
    setEditingEntry(null);
    setEditingTrip(false);
    setEditingDay(null);
    setSelectedDate(null);
  }

  if (!trip)
    return (
      <View style={styles.emptyScreen}>
        <EmptyState
          title="No trips yet"
          message="Create a trip from Home to start planning."
          actionLabel="Go to Home"
          onActionPress={() => navigation.navigate('Home')}
        />
      </View>
    );

  const entries = itinerary.filter((e) => e.tripId === trip.id);
  const doneDates = doneDatesByTrip[trip.id] ?? [];
  const tripDays = Array.from({ length: getTripLength(trip.startDate, trip.endDate) }, (_, i) =>
    getTripDayDate(trip.startDate, i + 1)
  );
  const today = toIsoDate(new Date());
  // Open on the day you picked, else today if it's in the trip, else Day 1
  const activeDate = tripDays.includes(selectedDate)
    ? selectedDate
    : tripDays.includes(today)
      ? today
      : trip.startDate;
  const dayEntries = entries.filter((e) => e.date === activeDate);

  const saveEntry = (id, form) => {
    if (id) updateEntry(id, form);
    else addEntry(trip.id, form);
    setEditingEntry(null);
  };
  const saveDay = ({ updates, removedIds }) => {
  updates.forEach(({ id, form }) => updateEntry(id, form));
  removedIds.forEach((id) => deleteEntry(id));
  setEditingDay(null);
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 24,
        }}
      >
        <ItineraryHeader
          title="Itinerary"
          onBackPress={() => navigation.navigate('Home')}
        />
        <View
          style={{
            paddingHorizontal: SCREEN_PADDING,
          }}
        >
          <TripSelector />
          <View style={styles.tripActions}>
            <ActionButton
              action="edit"
              size="sm"
              accessibilityLabel="Edit trip"
              onPress={() => setEditingTrip(true)}
            />
            <ActionButton
              action="delete"
              size="sm"
              accessibilityLabel="Delete trip"
              onPress={() =>
                confirmDelete(
                  'Delete this trip?',
                  `Remove ${trip.destination}, its plans, notes, and packing list from this device?`,
                  () => deleteTrip(trip.id)
                )
              }
            />
          </View>
          <SegmentTabs tabs={TABS} active={activeTab} onChange={setActiveTab} />
          {activeTab === 'Notes' ? (
            <View style={styles.notesSection}>
              <AppText variant="heading">Trip notes</AppText>
              <TextInput
                accessibilityLabel="Notes"
                multiline
                textAlignVertical="top"
                value={trip.notes}
                onChangeText={(notes) => updateNotes(trip.id, notes)}
                style={styles.notesInput}
              />
              <AppText variant="caption" style={styles.saveStatus}>
                {saveError
                  ? 'Not saved. Use Retry saving above.'
                  : saving
                    ? 'Saving...'
                    : 'Saved on this device'}
              </AppText>
            </View>
          ) : (
            <>
              <View style={styles.itinerarySection}>
                <AppText variant="heading">Itinerary</AppText>
              </View>

              <DayTabs
                key={trip.id}
                days={tripDays}
                startDate={trip.startDate}
                value={activeDate}
                onChange={setSelectedDate}
              />

              <DayHeader
                dayLabel={getDayLabel(trip.startDate, activeDate)}
                dateLabel={formatFullDate(activeDate)}
                done={doneDates.includes(activeDate)}
                onToggleDone={() => toggleDayDone(trip.id, activeDate)}
              />

              {dayEntries.length === 0 ? (
                <EmptyState
                  title="No plans for this day"
                  message="Tap + Add Plan to add something for this day."
                  style={{ marginTop: rem(0.75) }}
                />
              ) : (
                <ItineraryCard
                  entries={dayEntries}
                  onToggleActivity={toggleActivity}
                  onEdit={() => setEditingDay(dayEntries)}
                  onDelete={() =>
                    confirmDelete(
                      'Delete this day?',
                      `Remove ${dayEntries.length === 1 ? 'the plan' : `all ${dayEntries.length} plans`} on ${formatFullDate(activeDate)}?`,
                      () => dayEntries.forEach((e) => deleteEntry(e.id))
                    )
                  }
                />
              )}
            </>
          )}
        </View>
      </ScrollView>
      <EditEntryModal
        entry={editingEntry}
        trip={trip}
        onClose={() => setEditingEntry(null)}
        onSave={saveEntry}
      />
      <EditDayModal
        entries={editingDay}
        trip={trip}
        onClose={() => setEditingDay(null)}
        onSave={saveDay}
      />
      <NewTripModal
        visible={editingTrip}
        trip={trip}
        onClose={() => setEditingTrip(false)}
        onSubmit={(form) => {
          updateTrip(trip.id, form);
          setEditingTrip(false);
        }}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  emptyScreen: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    padding: SCREEN_PADDING,
  },
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  dateLabel: {
    marginTop: rem(0.25),
  },
  tripActions: {
    marginVertical: rem(1),
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: rem(0.75),
  },
  statusBadge: {
    height: rem(1.75),
    justifyContent: 'center',
    paddingVertical: 0,
  },
  notesSection: {
    marginTop: rem(1.25),
  },
  itinerarySection: {
    marginTop: rem(1.25),
  },
  notesInput: {
    marginTop: rem(0.75),
    minHeight: 220,
    borderRadius: rem(1),
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: rem(1),
    fontFamily: fonts.regular,
    fontSize: rem(1),
    lineHeight: rem(1.5),
    color: colors.ink,
  },
  saveStatus: {
    marginTop: rem(0.5),
  },

  progress: {
    marginTop: rem(0.5),
    backgroundColor: '#E5E7EB',
  },
  addButton: {
    marginVertical: rem(1.25),
    alignItems: 'center',
    borderRadius: 9999,
    backgroundColor: colors.brand[500],
    paddingVertical: rem(0.75),
  },
  addLabel: {
    fontFamily: fonts.semibold,
    color: '#FFFFFF',
  },
});
