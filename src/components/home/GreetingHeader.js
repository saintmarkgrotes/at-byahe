import { fonts, rem } from '../../constants/typography';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CalendarDays, CirclePlus } from 'lucide-react-native';
import colors from '../../constants/colors';
import { SCREEN_PADDING } from '../../constants/layout';
import { AppText, Pill } from '../common';
export default function GreetingHeader({ name, greeting, dateLabel, onNewTripPress }) {
  const insets = useSafeAreaInsets();
  return (
    <LinearGradient
      colors={['#FFFFFF', colors.mint]}
      style={{
        paddingTop: insets.top + 72,
      }}
    >
      <View style={styles.header}>
        <View>
          <AppText style={styles.greeting}>Hello{name ? ` ${name}` : ''},</AppText>
          <AppText variant="display">{greeting}</AppText>

          <View style={styles.dateRow}>
            <CalendarDays size={20} color={colors.brand[600]} strokeWidth={1.75} />
            <AppText variant="subheading" style={styles.dateLabel}>
              {dateLabel}
            </AppText>
          </View>
        </View>

        <Pill icon={CirclePlus} label="New Trip" size="md" tone="brand" onPress={onNewTripPress} />
      </View>
    </LinearGradient>
  );
}
const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingBottom: rem(1.75),
    paddingHorizontal: SCREEN_PADDING,
  },
  greeting: {
    fontFamily: fonts.medium,
    fontSize: 22,
    lineHeight: undefined,
    color: colors.brand[600],
  },
  dateRow: {
    marginTop: rem(0.75),
    flexDirection: 'row',
    alignItems: 'center',
    gap: rem(0.5),
  },
  dateLabel: {
    fontFamily: fonts.medium,
  },
});
