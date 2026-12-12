import { fonts, rem } from '../../constants/typography';
import colors from '../../constants/colors';
import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { useTrips } from '../../context/TripsContext';
import AppText from './AppText';
import { formatRange } from '../../utils/date';
export default function TripSelector() {
  const { trips, selectedTrip, selectTrip } = useTrips();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{
        gap: 8,
        paddingVertical: 16,
      }}
    >
      {trips.map((trip) => (
        <Pressable
          key={trip.id}
          accessibilityRole="button"
          accessibilityState={{
            selected: trip.id === selectedTrip?.id,
          }}
          onPress={() => selectTrip(trip.id)}
          style={trip.id === selectedTrip?.id ? styles.tripSelected : styles.tripDefault}
        >
          <AppText style={styles.label}>{trip.destination}</AppText>
          <AppText variant="caption">{formatRange(trip.startDate, trip.endDate)}</AppText>
        </Pressable>
      ))}
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  tripSelected: {
    borderRadius: rem(1),
    backgroundColor: colors.brand[100],
    paddingHorizontal: rem(1),
    paddingVertical: rem(0.75),
  },
  tripDefault: {
    borderRadius: rem(1),
    backgroundColor: '#F3F4F6',
    paddingHorizontal: rem(1),
    paddingVertical: rem(0.75),
  },
  label: {
    fontFamily: fonts.semibold,
  },
});
