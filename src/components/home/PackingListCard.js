import { fonts, rem } from '../../constants/typography';
import { View, StyleSheet } from 'react-native';
import { Backpack, SquareChevronRight } from 'lucide-react-native';
import colors from '../../constants/colors';
import { formatRange } from '../../utils/date';
import { AppText, Card, ProgressBar } from '../common';
export default function PackingListCard({ list, onPress }) {
  const progress = list.total > 0 ? list.packed / list.total : 0;
  const dates = formatRange(list.startDate, list.endDate);
  const countLabel = `${list.packed} of ${list.total} packed`;
  return (
    <Card
      accessibilityRole="button"
      accessibilityLabel={`Open ${list.title} packing list, ${dates}. ${countLabel}.`}
      onPress={onPress}
      style={({ hovered, focused }) => [
        styles.card,
        hovered && styles.hovered,
        focused && styles.focused,
      ]}
    >
      <View style={styles.icons}>
        <View style={styles.icon}>
          <Backpack size={20} color={colors.brand[700]} strokeWidth={1.75} aria-hidden />
        </View>
        <SquareChevronRight size={20} color={colors.brand[700]} strokeWidth={1.75} aria-hidden />
      </View>
      <AppText style={styles.title} numberOfLines={2}>{list.title}</AppText>
      <AppText variant="caption" style={styles.secondary}>{dates}</AppText>

      <View style={styles.progress}>
        <View style={styles.progressLabels}>
          <AppText variant="caption" style={styles.secondary}>{countLabel}</AppText>
          <AppText variant="caption" style={styles.secondary}>{Math.round(progress * 100)}%</AppText>
        </View>
        <ProgressBar value={progress} />
      </View>
    </Card>
  );
}
const styles = StyleSheet.create({
  card: {
    flex: 1,
    padding: rem(0.875),
    borderColor: colors.brand[200],
    backgroundColor: colors.brand[50],
  },
  hovered: { borderColor: colors.brand[700] },
  focused: { outlineColor: colors.brand[700], outlineStyle: 'solid', outlineWidth: 2 },
  icons: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: rem(0.625),
  },
  icon: {
    height: 36,
    width: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: rem(0.75),
    backgroundColor: colors.brand[100],
  },
  title: {
    fontFamily: fonts.bold,
    color: colors.ink,
  },
  secondary: { color: '#466358' },
  progress: {
    marginTop: 'auto',
    paddingTop: rem(0.75),
  },
  progressLabels: {
    marginBottom: rem(0.5),
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: rem(0.375),
    justifyContent: 'space-between',
  },
});
