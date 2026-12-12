import { fonts, rem } from '../../constants/typography';
import { Pressable, View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SquareArrowLeft } from 'lucide-react-native';
import colors from '../../constants/colors';
import { SCREEN_PADDING } from '../../constants/layout';
import { AppText } from '../common';

// Mint gradient header: back button, trip name and date range
export default function ItineraryHeader({ title, dateLabel, onBackPress }) {
  const insets = useSafeAreaInsets();
  return (
    <LinearGradient
      colors={['#FFFFFF', colors.mint]}
      style={{
        paddingTop: insets.top + 40,
        paddingBottom: 28,
        paddingHorizontal: SCREEN_PADDING,
      }}
    >
      <View style={styles.header}>
        <Pressable
          onPress={onBackPress}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={styles.backButton}
        >
          <SquareArrowLeft size={30} color={colors.ink} strokeWidth={1.75} />
        </Pressable>

        <View style={styles.title}>
          <AppText variant="display" numberOfLines={1}>
            {title}
          </AppText>
          <AppText style={styles.date}>{dateLabel}</AppText>
        </View>
      </View>
    </LinearGradient>
  );
}
const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: rem(0.75),
  },
  backButton: {
    marginTop: rem(0.75),
  },
  title: {
    flex: 1,
  },
  date: {
    fontFamily: fonts.medium,
    fontSize: rem(1.25),
    lineHeight: rem(1.75),
    color: colors.ink,
  },
});
