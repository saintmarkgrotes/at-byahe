import { StyleSheet, View } from 'react-native';
import { rem } from '../../constants/typography';
import { AppText, SectionHeader } from '../common';
import TripCard from './TripCard';

export default function TripColumn({ title, trip, emptyMessage, actionLabel, onTripPress }) {
  return (
    <View style={styles.column}>
      <SectionHeader size="sm" title={title} />
      {trip ? (
        <TripCard trip={trip} inColumn actionLabel={actionLabel} onPress={() => onTripPress(trip)} />
      ) : (
        <AppText style={styles.empty}>{emptyMessage}</AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  // Wrap when two readable cards no longer fit in the row.
  column: { flexBasis: 128, flexGrow: 1, minWidth: 0 },
  empty: { color: '#466358', fontSize: rem(0.875), lineHeight: rem(1.25) },
});
