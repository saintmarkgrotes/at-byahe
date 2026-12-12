import { rem } from '../../constants/typography';
import colors from '../../constants/colors';
import { View, StyleSheet } from 'react-native';
// `value` is between 0 and 1
export default function ProgressBar({ value = 0, style }) {
  const percent = Math.min(Math.max(value, 0), 1) * 100;
  return (
    <View style={[styles.track, style]}>
      <View style={[styles.fill, { width: `${percent}%` }]} />
    </View>
  );
}
const styles = StyleSheet.create({
  track: {
    height: rem(0.5),
    overflow: 'hidden',
    borderRadius: 9999,
    backgroundColor: colors.brand[100],
  },
  fill: {
    height: '100%',
    borderRadius: 9999,
    backgroundColor: colors.brand[500],
  },
});
