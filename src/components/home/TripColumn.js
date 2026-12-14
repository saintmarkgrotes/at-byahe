import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ChevronDown, ChevronUp } from 'lucide-react-native';
import colors from '../../constants/colors';
import { fonts, rem } from '../../constants/typography';
import { AppText, SectionHeader } from '../common';
import TripCard from './TripCard';

export default function TripColumn({ title, trips, emptyMessage, onTripPress }) {
  const [showAll, setShowAll] = useState(false);
  const [firstTrip] = trips;
  const hasMore = trips.length > 1;
  const Chevron = showAll ? ChevronUp : ChevronDown;
  const buttonLabel = showAll ? 'Show less' : 'Show more';

  return (
    <View style={styles.column}>
      <SectionHeader size="sm" title={title} />
      <View style={styles.cards}>
        {firstTrip ? (
          <TripCard trip={firstTrip} inColumn onPress={() => onTripPress(firstTrip)} />
        ) : (
          <AppText style={styles.empty}>{emptyMessage}</AppText>
        )}

        {/* Keep the toggle beside the preview so it stays in place when more cards appear. */}
        {hasMore && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${buttonLabel} in ${title}`}
            accessibilityState={{ expanded: showAll }}
            onPress={() => setShowAll((expanded) => !expanded)}
            style={({ pressed, hovered, focused }) => [
              styles.button,
              (pressed || hovered) && styles.buttonActive,
              focused && styles.buttonFocused,
            ]}
          >
            <AppText style={styles.buttonLabel}>{buttonLabel}</AppText>
            <Chevron size={16} color={colors.brand[700]} strokeWidth={2} aria-hidden />
          </Pressable>
        )}

        {showAll && trips.slice(1).map((trip) => (
          <TripCard key={trip.id} trip={trip} inColumn onPress={() => onTripPress(trip)} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Wrap when two readable cards no longer fit in the row.
  column: { flexBasis: 128, flexGrow: 1, minWidth: 0 },
  cards: { gap: rem(0.75) },
  empty: { color: '#466358', fontSize: rem(0.875), lineHeight: rem(1.25) },
  button: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: rem(0.375),
    paddingHorizontal: rem(0.625),
    paddingVertical: rem(0.5),
    borderRadius: rem(0.75),
    backgroundColor: colors.brand[50],
  },
  buttonActive: { backgroundColor: colors.brand[100] },
  buttonFocused: { outlineColor: colors.brand[700], outlineStyle: 'solid', outlineWidth: 2 },
  buttonLabel: {
    flexShrink: 1,
    fontFamily: fonts.bold,
    color: colors.brand[700],
    textAlign: 'center',
  },
});
