import { rem } from '../constants/typography';
import { useState } from 'react';
import { ScrollView, View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyState, SectionHeader } from '../components/common';
import {
  CalendarCard,
  GreetingHeader,
  NewTripModal,
  PackingListCard,
  TripCarousel,
  WeatherCard,
} from '../components/home';
import TripColumn from '../components/home/TripColumn';
import { SCREEN_PADDING, TAB_BAR_HEIGHT } from '../constants/layout';
import { useTrips } from '../context/TripsContext';
import useGreeting from '../hooks/useGreeting';
import { formatHeaderDate, parseDate } from '../utils/date';
export default function HomeScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const greeting = useGreeting();
  const { trips, packingLists, addTrip, selectTrip, profile, now: today } = useTrips();
  const [newTripOpen, setNewTripOpen] = useState(false);
  const currentTrips = trips.filter((trip) => trip.status === 'ongoing');
  const upcomingTrips = trips.filter((trip) => trip.status === 'planned');
  const pastTrips = trips.filter((trip) => trip.status === 'completed');
  // Trips are ordered by start date. Past trips are previewed by their end date.
  const currentPreview = currentTrips[currentTrips.length - 1];
  const pastPreview = pastTrips.reduce(
    (latest, trip) => (!latest || trip.endDate >= latest.endDate ? trip : latest),
    undefined
  );
  const packingByTrip = new Map(packingLists.map((list) => [list.tripId, list]));
  // Upcoming trips are already ordered by start date. Skip trips without a packing list.
  const upcomingPackingLists = upcomingTrips
    .map((trip) => packingByTrip.get(trip.id))
    .filter(Boolean)
    .slice(0, 4);
  const nextTrip = currentTrips[0] ?? upcomingTrips[0];
  const tripRange = nextTrip
    ? {
        start: parseDate(nextTrip.startDate),
        end: parseDate(nextTrip.endDate),
      }
    : null;
  const handleCreateTrip = (form) => {
    addTrip(form); // saves the trip and selects it
    setNewTripOpen(false);
    navigation.navigate('Itinerary'); // remove this line to stay on Home after saving
  };
  const handleTripPress = (trip) => {
    selectTrip(trip.id);
    navigation.navigate('Itinerary');
  };
  return (
    <View style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 24,
        }}
      >
        <GreetingHeader
          name={profile.firstName.trim()}
          greeting={greeting}
          dateLabel={formatHeaderDate(today)}
          onNewTripPress={() => setNewTripOpen(true)}
        />

          {/* Calendar + weather (weather follows the ongoing or next planned trip) */}
          <View style={styles.calendarSection}>
            <View style={styles.calendar}>
              <SectionHeader size="sm" title="Calendar" />
              <CalendarCard today={today} tripRange={tripRange} style={styles.sideCard} />
            </View>
            <View style={styles.weather}>
              <SectionHeader size="sm" title="Weather" />
              <WeatherCard style={styles.sideCard} />
            </View>
          </View>

        {upcomingTrips.length > 0 ? (
          <View style={styles.tripSection}>
            <SectionHeader
              title="Upcoming Trips"
              subtitle={upcomingTrips.length > 1 ? 'Swipe through your trips.' : undefined}
              style={styles.sectionHeader}
            />
            <TripCarousel trips={upcomingTrips} previewAdjacent onTripPress={handleTripPress} />
          </View>
        ) : null}

        {(currentPreview || pastPreview) && (
          <View style={styles.tripColumns}>
            <TripColumn
              title="Current Trips"
              trip={currentPreview}
              emptyMessage="No trips in progress."
              onTripPress={handleTripPress}
            />
            <TripColumn
              title="Past Trips"
              trip={pastPreview}
              emptyMessage="No completed trips."
              actionLabel="Open Profile"
              onTripPress={() => navigation.navigate('Profile')}
            />
          </View>
        )}
        {trips.length === 0 ? (
          <View style={styles.emptySection}>
            <EmptyState title="No trips yet" message="Tap + New Trip to plan your first trip." />
          </View>
        ) : null}

        {/* Packing lists */}
        <View style={styles.packingSection}>
          <SectionHeader
            title="Packing List"
            actionLabel="Open Packing"
            onActionPress={() => navigation.navigate('Packing')}
          />
          {upcomingPackingLists.length === 0 ? (
            <EmptyState
              title="No upcoming packing lists"
              message="Add things to bring when you create an upcoming trip, or use the Packing tab."
            />
          ) : (
            <View style={styles.packingGrid}>
              {upcomingPackingLists.map((list) => (
                <View key={list.id} style={styles.packingCell}>
                  <PackingListCard
                    list={list}
                    onPress={() => {
                      selectTrip(list.tripId);
                      navigation.navigate('Packing');
                    }}
                  />
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      <NewTripModal
        visible={newTripOpen}
        onClose={() => setNewTripOpen(false)}
        onSubmit={handleCreateTrip}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  calendarSection: {
    marginTop: rem(1),
    flexDirection: 'row',
    gap: rem(0.75),
    paddingHorizontal: SCREEN_PADDING,
  },
  calendar: {
    flex: 1,
  },
  weather: {
    width: rem(8),
  },
  sideCard: {
    flex: 1, // both cards stretch to the same height
  },
  tripSection: {
    marginTop: rem(2),
  },
  sectionHeader: {
    paddingHorizontal: SCREEN_PADDING,
  },
  tripColumns: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: rem(0.75),
    marginTop: rem(2),
    paddingHorizontal: SCREEN_PADDING,
  },
  emptySection: {
    marginTop: rem(2),
    paddingHorizontal: SCREEN_PADDING,
  },
  packingSection: {
    marginTop: rem(2),
    paddingHorizontal: SCREEN_PADDING,
  },
  // Split the gutter between the cells so an odd card keeps its column width.
  packingGrid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 12, marginHorizontal: -6 },
  packingCell: { width: '50%', minWidth: 0, paddingHorizontal: 6 },
});
