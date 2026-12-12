import { shadows } from '../../constants/shadows';
import { fonts, rem } from '../../constants/typography';
import colors from '../../constants/colors';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { List, Plane, SquareChevronRight } from 'lucide-react-native';
import { formatRange, getTripLength } from '../../utils/date';
import { AppText, Pill } from '../common';
const TRIP_CARD_HEIGHT = 208;
const STATUS_LABELS = {
  planned: 'Planned',
  ongoing: 'Ongoing',
  completed: 'Completed',
};
export default function TripCard({ trip, width, onPress, compact = false }) {
  const days = getTripLength(trip.startDate, trip.endDate);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${trip.destination}, ${formatRange(trip.startDate, trip.endDate)}. View trip plans`}
      style={({ pressed }) => [
        styles.card,
        { width },
        pressed && styles.cardPressed,
      ]}
    >
      {trip.image ? (
        <Image source={trip.image} resizeMode="cover" style={StyleSheet.absoluteFill} />
      ) : null}

      {/* Fades the photo into brand green so the text stays readable */}
      <LinearGradient
        colors={['rgba(15,165,108,0)', 'rgba(15,165,108,0.95)']}
        locations={[0.2, 1]}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.status}>
        <Pill label={STATUS_LABELS[trip.status]} />
      </View>

      <View style={styles.content}>
        <AppText
          variant="display"
          numberOfLines={2}
          style={compact ? styles.compactTitle : styles.title}
        >
          {trip.destination}
        </AppText>
        <AppText style={styles.date}>{formatRange(trip.startDate, trip.endDate)}</AppText>

        <View style={styles.details}>
          <Pill icon={Plane} label={`${days} days`} />
          <Pill icon={List} label={`${trip.activitiesCount} activities`} />
          <SquareChevronRight size={22} color="#FFFFFF" strokeWidth={1.75} />
        </View>
      </View>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  cardPressed: {
    opacity: 0.95,
  },
  card: {
    height: TRIP_CARD_HEIGHT,
    overflow: 'hidden',
    borderRadius: rem(1),
    backgroundColor: colors.brand[500],
    ...shadows.trip,
  },
  status: {
    position: 'absolute',
    right: rem(1),
    top: rem(1),
  },
  content: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: rem(1.25),
  },
  compactTitle: {
    fontSize: rem(1.5),
    lineHeight: rem(1.75),
    color: '#FFFFFF',
  },
  title: {
    fontSize: 34,
    color: '#FFFFFF',
  },
  date: {
    marginTop: rem(0.25),
    fontFamily: fonts.medium,
    fontSize: rem(1),
    lineHeight: rem(1.5),
    color: 'rgba(255, 255, 255, 0.95)',
  },
  details: {
    marginTop: rem(0.75),
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: rem(0.5),
  },
});
