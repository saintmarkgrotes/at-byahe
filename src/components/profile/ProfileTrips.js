import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ChevronDown, ChevronUp, MapPin, MapPinned, Smartphone } from 'lucide-react-native';
import { AppText } from '../common';
import colors from '../../constants/colors';
import { SCREEN_PADDING } from '../../constants/layout';
import { fonts, rem } from '../../constants/typography';
import { useTrips } from '../../context/TripsContext';
import {
  formatDateLabel,
  formatLongRange,
  formatShortDate,
  getDayLabel,
  parseDate,
} from '../../utils/date';

// Tap a trip to preview its plans without switching the trip on the Itinerary tab.
export default function ProfileTrips() {
  const { trips, itinerary } = useTrips();
  const saved = trips.filter((trip) => trip.status !== 'completed');
  const completed = trips.filter((trip) => trip.status === 'completed').reverse();
  // Start on Completed if all the trips are in the past.
  const [active, setActive] = useState(
    saved.length ? 'Saved' : completed.length ? 'Completed' : 'Saved'
  );
  const [expanded, setExpanded] = useState(null);
  const groups = { Saved: saved, Completed: completed };

  return (
    <View style={styles.section}>
      <AppText variant="heading" accessibilityRole="header" style={styles.heading}>
        My trips
      </AppText>
      {/* Trip filters and counts */}
      <View style={styles.filters}>
        {Object.keys(groups).map((label) => (
          <Pressable
            key={label}
            accessibilityRole="button"
            accessibilityState={{ selected: active === label }}
            onPress={() => {
              setActive(label);
              setExpanded(null);
            }}
            style={({ pressed }) => [
              styles.filter,
              active === label && styles.active,
              pressed && styles.pressed,
            ]}
          >
            <AppText style={[styles.filterText, active === label && styles.selectedText]}>
              {label} ({groups[label].length})
            </AppText>
          </Pressable>
        ))}
      </View>

      {groups[active].length === 0 ? (
        <View style={styles.empty}>
          <MapPinned size={38} color={colors.brand[700]} strokeWidth={1.75} aria-hidden />
          <AppText style={styles.title}>
            {active === 'Saved' ? 'No saved trips yet' : 'No completed trips yet'}
          </AppText>
          <AppText style={styles.secondary}>
            {active === 'Saved'
              ? 'Create a trip on Home to see it here.'
              : 'Trips appear here after their end date.'}
          </AppText>
        </View>
      ) : (
        groups[active].map((trip) => {
          const open = expanded === trip.id;
          const Chevron = open ? ChevronUp : ChevronDown;
          const start = parseDate(trip.startDate);
          const end = parseDate(trip.endDate);
          const dates =
            trip.startDate === trip.endDate
              ? formatDateLabel(start)
              : start.getFullYear() === end.getFullYear()
                ? formatLongRange(trip.startDate, trip.endDate)
                : `${formatDateLabel(start)} – ${formatDateLabel(end)}`;
          return (
            <View key={trip.id} style={styles.trip}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${trip.destination}, ${dates}. Preview trip`}
                accessibilityState={{ expanded: open }}
                onPress={() => setExpanded(open ? null : trip.id)}
                style={({ pressed }) => [styles.row, pressed && styles.pressed]}
              >
                <View style={styles.calendar} aria-hidden>
                  <AppText style={styles.month}>{formatShortDate(start).split(' ')[0]}</AppText>
                  <AppText style={styles.day}>{start.getDate()}</AppText>
                </View>
                <View style={styles.details}>
                  <AppText style={styles.title}>{trip.destination}</AppText>
                  <AppText style={styles.secondary}>{dates}</AppText>
                  {trip.status === 'ongoing' && <AppText style={styles.highlight}>Ongoing</AppText>}
                </View>
                <Chevron color={colors.brand[700]} size={22} aria-hidden />
              </Pressable>
              {open && (
                <TripPreview
                  trip={trip}
                  entries={itinerary.filter((entry) => entry.tripId === trip.id)}
                />
              )}
            </View>
          );
        })
      )}
      <View style={styles.footer}>
        <Smartphone size={17} color="#52645B" aria-hidden />
        <AppText variant="muted" style={[styles.secondary, styles.details]}>
          Trips are stored only on this device.
        </AppText>
      </View>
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
  heading: { fontFamily: fonts.bold, color: colors.ink },
  filters: { flexDirection: 'row', gap: 8, marginTop: 16, marginBottom: 8 },
  filter: {
    flex: 1,
    borderRadius: 9999,
    backgroundColor: colors.brand[50],
    minHeight: 48,
    paddingHorizontal: 6,
    paddingVertical: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  active: { backgroundColor: colors.brand[700] },
  filterText: {
    fontFamily: fonts.bold,
    textAlign: 'center',
    color: colors.brand[700],
    fontSize: rem(0.9375),
  },
  selectedText: { color: '#FFFFFF' },
  pressed: { opacity: 0.75 },
  empty: { alignItems: 'center', paddingVertical: 40, gap: 8 },
  trip: { borderBottomWidth: 1, borderBottomColor: '#DFEAE4' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 18 },
  calendar: {
    backgroundColor: colors.brand[100],
    borderRadius: 16,
    alignItems: 'center',
    minWidth: 56,
    padding: 8,
  },
  month: {
    fontFamily: fonts.bold,
    fontSize: rem(0.8125),
    color: colors.brand[700],
    textTransform: 'uppercase',
  },
  day: {
    fontFamily: fonts.extrabold,
    fontSize: rem(1.375),
    lineHeight: rem(1.625),
    color: colors.brand[700],
  },
  details: { flex: 1, gap: 2 },
  title: { fontFamily: fonts.bold, fontSize: rem(1.125), lineHeight: rem(1.5) },
  secondary: { color: '#52645B', fontSize: rem(0.875), lineHeight: rem(1.25) },
  preview: {
    gap: 16,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.brand[50],
    marginBottom: 16,
  },
  stop: { flexDirection: 'row', gap: 10 },
  highlight: { color: colors.brand[700], fontFamily: fonts.bold, fontSize: rem(0.875) },
  location: { fontFamily: fonts.bold },
  footer: { flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 24 },
});
