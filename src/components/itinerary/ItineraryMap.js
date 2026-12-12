import { fonts, rem } from '../../constants/typography';
import colors from '../../constants/colors';
import { useState } from 'react';
import { Linking, Pressable, View, StyleSheet } from 'react-native';
import { AppText, Pill } from '../common';
import MapPreview from './MapPreview';
export default function ItineraryMap({ trip, entries }) {
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [openError, setOpenError] = useState(false);
  const locations = [
    ...new Set(entries.map((entry) => (entry.location ?? '').trim()).filter(Boolean)),
  ];
  const location = locations.includes(selectedLocation) ? selectedLocation : null;
  const query = location ? `${location}, ${trip.destination}` : trip.destination;
  const openMap = async () => {
    setOpenError(false);
    try {
      await Linking.openURL(
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
      );
    } catch {
      setOpenError(true);
    }
  };
  return (
    <View style={styles.section}>
      <AppText variant="subheading">Trip map</AppText>
      <AppText variant="muted" style={styles.description}>
        Save your destination and planned stops to explore offline.
      </AppText>
      <View style={styles.locations}>
        <Pill
          label={trip.destination}
          tone={location === null ? 'brand' : 'neutral'}
          style={location === null ? styles.selectedLocation : undefined}
          accessibilityState={{
            selected: location === null,
          }}
          onPress={() => setSelectedLocation(null)}
        />
        {locations.map((place) => (
          <Pill
            key={place}
            label={place}
            tone={location === place ? 'brand' : 'neutral'}
            style={location === place ? styles.selectedLocation : undefined}
            accessibilityState={{
              selected: location === place,
            }}
            onPress={() => setSelectedLocation(place)}
          />
        ))}
      </View>
      <MapPreview key={query} query={query} />
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`Open ${query} in Google Maps`}
        onPress={openMap}
        style={styles.openButton}
      >
        <AppText style={styles.openLabel}>Open in Google Maps</AppText>
      </Pressable>
      {openError ? (
        <AppText accessibilityRole="alert" style={styles.error}>
          Could not open Google Maps. Please try again.
        </AppText>
      ) : null}
      {locations.length === 0 ? (
        <AppText variant="muted" style={styles.emptyMessage}>
          Add locations to your itinerary plans to see them here.
        </AppText>
      ) : null}
    </View>
  );
}
const styles = StyleSheet.create({
  section: {
    marginTop: rem(1.25),
  },
  description: {
    marginTop: rem(0.25),
  },
  locations: {
    marginVertical: rem(1),
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: rem(0.5),
  },
  selectedLocation: {
    backgroundColor: colors.brand[100],
  },
  openButton: {
    marginTop: rem(1),
    alignItems: 'center',
    borderRadius: 9999,
    backgroundColor: colors.brand[500],
    paddingHorizontal: rem(1),
    paddingVertical: rem(0.75),
  },
  openLabel: {
    fontFamily: fonts.semibold,
    color: '#FFFFFF',
  },
  error: {
    marginTop: rem(0.5),
    fontSize: rem(0.875),
    lineHeight: rem(1.25),
    color: '#EF4444',
  },
  emptyMessage: {
    marginTop: rem(1),
  },
});
