import { rem } from '../../constants/typography';
import { Pressable, View, StyleSheet } from 'react-native';
import AppText from './AppText';

// size "lg": big title with optional subtitle + action (Upcoming Trips, Packing List)
// size "sm": small label above a card (Calendar, Today)
export default function SectionHeader({
  title,
  subtitle,
  actionLabel,
  onActionPress,
  size = 'lg',
  style,
}) {
  const isLarge = size === 'lg';
  return (
    <View style={[styles.header, isLarge ? styles.large : styles.small, style]}>
      <View>
        <AppText variant={isLarge ? 'heading' : 'subheading'}>{title}</AppText>
        {subtitle ? <AppText variant="muted">{subtitle}</AppText> : null}
      </View>

      {actionLabel ? (
        <Pressable onPress={onActionPress} hitSlop={8}>
          <AppText variant="muted">{actionLabel}</AppText>
        </Pressable>
      ) : null}
    </View>
  );
}
const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  large: {
    marginBottom: rem(1),
  },
  small: {
    marginBottom: rem(0.5),
  },
});
