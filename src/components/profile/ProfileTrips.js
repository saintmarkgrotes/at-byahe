import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ChevronDown, ChevronUp, MapPin, Smartphone } from 'lucide-react-native';
import { AppText } from '../common';
import colors from '../../constants/colors';
import { SCREEN_PADDING } from '../../constants/layout';
import { fonts, rem } from '../../constants/typography';
import { useTrips } from '../../context/TripsContext';
import {
  formatDateLabel,
  formatLongRange,
  getDayLabel,
  parseDate,
} from '../../utils/date';

// Tap a trip to preview its plans without switching the trip on the Itinerary tab.
export default function ProfileTrips() {
  const { trips, itinerary } = useTrips();
  const [showAll, setShowAll] = useState(false);
  const [expanded, setExpanded] = useState(null);
  const ongoing = trips.filter((trip) => trip.status === 'ongoing').reverse();
  const upcoming = trips.filter((trip) => trip.status === 'planned');
  const completed = trips
    .filter((trip) => trip.status === 'completed')
    .sort((a, b) => b.endDate.localeCompare(a.endDate) || b.startDate.localeCompare(a.startDate));
  const groups = [
    { title: 'Saved', trips: [...ongoing, ...upcoming], empty: 'No saved trips yet.' },
    { title: 'Completed', trips: completed, empty: 'No completed trips yet.' },
  ];
  const hasMore = groups.some((group) => group.trips.length > 1);
  const MoreChevron = showAll ? ChevronUp : ChevronDown;
  const toggleMore = () => {
    if (showAll) setExpanded(null);
    setShowAll(!showAll);
  };

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <AppText variant="heading" accessibilityRole="header" style={styles.heading}>
          My trips
        </AppText>
        {hasMore && (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: showAll }}
            onPress={toggleMore}
            style={({ pressed, hovered, focused }) => [
              styles.moreButton,
              (pressed || hovered) && styles.pressed,
              focused && styles.focused,
            ]}
          >
            <AppText style={styles.highlight}>{showAll ? 'Show less' : 'Show more'}</AppText>
            <MoreChevron color={colors.brand[700]} size={18} aria-hidden />
          </Pressable>
        )}
      </View>
      <View style={styles.columns}>
        {groups.map((group) => (
          <View key={group.title} style={styles.column}>
            <AppText accessibilityRole="header" style={styles.columnTitle}>
              {group.title} ({group.trips.length})
            </AppText>
            {group.trips.length === 0 && <AppText style={styles.secondary}>{group.empty}</AppText>}
            {(showAll ? group.trips : group.trips.slice(0, 1)).map((trip) => (
              <ProfileTripCard
                key={trip.id}
                trip={trip}
                open={expanded === trip.id}
                onPress={() => setExpanded(expanded === trip.id ? null : trip.id)}
                itinerary={itinerary}
              />
            ))}
          </View>
        ))}
      </View>

      <View style={styles.footer}>
        <Smartphone size={17} color="#52645B" aria-hidden />
        <AppText variant="muted" style={[styles.secondary, styles.details]}>
          Trips are stored only on this device.
        </AppText>
      </View>
    </View>
  );
}

function ProfileTripCard({ trip, open, onPress, itinerary }) {
  const Chevron = open ? ChevronUp : ChevronDown;
  const start = parseDate(trip.startDate);
  const end = parseDate(trip.endDate);
  const dates =
    trip.startDate === trip.endDate
      ? formatDateLabel(start)
      : start.getFullYear() === end.getFullYear()
        ? formatLongRange(trip.startDate, trip.endDate)
        : `${formatDateLabel(start)} ? ${formatDateLabel(end)}`;
  const status = trip.status === 'ongoing' ? 'Ongoing' : trip.status === 'completed' ? 'Completed' : '';
  return (
    <View style={[styles.trip, status && styles.highlightedTrip]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={[trip.destination, dates, status, 'Preview trip'].filter(Boolean).join(', ')}
        accessibilityState={{ expanded: open }}
        onPress={onPress}
        style={({ pressed, hovered, focused }) => [
          styles.card,
          (pressed || hovered) && styles.pressed,
          focused && styles.focused,
        ]}
      >
        <View style={styles.cardHeading}>
          <AppText style={styles.title}>{trip.destination}</AppText>
          <Chevron color={colors.brand[700]} size={18} aria-hidden />
        </View>
        <AppText style={styles.secondary}>{dates}</AppText>
        {status ? <AppText style={styles.highlight}>{status}</AppText> : null}
      </Pressable>
      {open && (
        <TripPreview trip={trip} entries={itinerary.filter((entry) => entry.tripId === trip.id)} />
      )}
    </View>
  );
}

// Read-only stops and activities, with trip notes at the bottom.
function TripPreview({ trip, entries }) {
  return (
    <View style={styles.preview}>
      {entries.length === 0 && (
        <AppText style={styles.secondary}>No plans saved for this trip.</AppText>
      )}
      {entries.map((entry) => (
        <View key={entry.id} style={styles.stop}>
          <MapPin color={colors.brand[700]} size={18} aria-hidden />
          <View style={styles.details}>
            <AppText style={styles.highlight}>
              {getDayLabel(trip.startDate, entry.date)} · {entry.time}
            </AppText>
            <AppText style={styles.location}>{entry.location}</AppText>
            {entry.activities.map((activity) => (
              <AppText key={activity.id}>{activity.title}</AppText>
            ))}
          </View>
        </View>
      ))}
      {trip.notes.trim() ? (
        <View>
          <AppText style={styles.highlight}>Trip notes</AppText>
          <AppText>{trip.notes}</AppText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: 28,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  heading: { flexShrink: 1, fontFamily: fonts.bold, color: colors.ink },
  columns: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 16 },
  column: { flexBasis: 128, flexGrow: 1, minWidth: 0, gap: 8 },
  columnTitle: { fontFamily: fonts.bold, color: colors.ink },
  trip: { borderWidth: 1, borderColor: colors.brand[100], borderRadius: 14 },
  highlightedTrip: { backgroundColor: colors.brand[50], borderColor: colors.brand[200] },
  card: { minHeight: 48, borderRadius: 14, padding: 10, gap: 4 },
  cardHeading: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  pressed: { backgroundColor: colors.brand[100] },
  focused: { outlineColor: colors.brand[700], outlineStyle: 'solid', outlineWidth: 2 },
  moreButton: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 48,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: colors.brand[50],
  },
  details: { flex: 1, gap: 2 },
  title: { flex: 1, fontFamily: fonts.bold, fontSize: rem(1.125), lineHeight: rem(1.5) },
  secondary: { color: '#52645B', fontSize: rem(0.875), lineHeight: rem(1.25) },
  preview: {
    gap: 16,
    padding: 10,
    borderRadius: 12,
    backgroundColor: colors.brand[50],
    marginBottom: 8,
  },
  stop: { flexDirection: 'row', gap: 10 },
  highlight: { color: colors.brand[700], fontFamily: fonts.bold, fontSize: rem(0.875) },
  location: { fontFamily: fonts.bold },
  footer: { flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 24 },
});
