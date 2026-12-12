import { fonts, rem } from '../../constants/typography';
import { View, StyleSheet } from 'react-native';
import { Backpack, SquareChevronRight } from 'lucide-react-native';
import colors from '../../constants/colors';
import { formatRange } from '../../utils/date';
import { AppText, Card, ProgressBar } from '../common';
export default function PackingListCard({ list, onPress }) {
  const progress = list.total > 0 ? list.packed / list.total : 0;
  return (
    <Card onPress={onPress} style={styles.card}>
      <View style={styles.summary}>
        <View style={styles.icon}>
          <Backpack size={34} color="#FFFFFF" strokeWidth={1.75} />
        </View>

        <View style={styles.details}>
          <AppText variant="heading" style={styles.title} numberOfLines={1}>
            {list.title}
          </AppText>
          <AppText variant="muted" style={styles.date}>
            {formatRange(list.startDate, list.endDate)}
          </AppText>
        </View>

        <SquareChevronRight size={28} color={colors.brand[600]} strokeWidth={1.75} />
      </View>

      <View style={styles.progress}>
        <View style={styles.progressLabels}>
          <AppText variant="caption">
            {list.packed} of {list.total} packed
          </AppText>
          <AppText variant="caption">{Math.round(progress * 100)}%</AppText>
        </View>
        <ProgressBar value={progress} />
      </View>
    </Card>
  );
}
const styles = StyleSheet.create({
  card: {
    padding: rem(1),
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rem(1),
  },
  icon: {
    height: 76,
    width: 76,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: rem(1),
    backgroundColor: colors.brand[500],
  },
  details: {
    flex: 1,
  },
  title: {
    fontFamily: fonts.bold,
  },
  date: {
    marginTop: rem(0.125),
    fontSize: rem(1),
    lineHeight: rem(1.5),
  },
  progress: {
    marginTop: rem(1),
  },
  progressLabels: {
    marginBottom: rem(0.5),
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
