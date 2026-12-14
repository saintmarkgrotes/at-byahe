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

        {[
          {
            title: 'Current Trips',
            data: currentTrips,
          },
          {
            title: 'Upcoming Trips',
            data: upcomingTrips,
            previewAdjacent: true,
          },
          {
            title: 'Past Trips',
            data: [...pastTrips].reverse(),
          },
        ].map(({ title, data, previewAdjacent }) =>
          data.length > 0 ? (
            <View key={title} style={styles.tripSection}>
              <SectionHeader
                title={title}
                subtitle={
                  previewAdjacent && data.length > 1
                    ? 'Swipe through your trips.'
                    : 'Tap a trip to view its plans.'
                }
                style={styles.sectionHeader}
              />
              <TripCarousel
                trips={data}
                previewAdjacent={previewAdjacent}
                onTripPress={handleTripPress}
              />
            </View>
          ) : null
        )}
        {trips.length === 0 ? (
          <View style={styles.emptySection}>
            <EmptyState title="No trips yet" message="Tap + New Trip to plan your first trip." />
          </View>
        ) : null}

        {/* Packing lists */}
        <View style={styles.packingSection}>
          <SectionHeader title="Packing List" />
          {packingLists.length === 0 ? (
            <EmptyState
              title="No packing lists yet"
              message="Add things to bring when you create a trip, or list them on the Packing tab."
            />
          ) : (
            packingLists.map((list) => (
              <PackingListCard
                key={list.id}
                list={list}
                onPress={() => {
                  selectTrip(list.tripId);
                  navigation.navigate('Packing');
                }}
              />
            ))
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
    paddingHorizontal: rem(1.5),
  },
  emptySection: {
    marginTop: rem(2),
    paddingHorizontal: SCREEN_PADDING,
  },
  packingSection: {
    marginTop: rem(2),
    paddingHorizontal: SCREEN_PADDING,
  },
});
