import { fonts, rem } from '../../constants/typography';
import { Pressable, View, StyleSheet } from 'react-native';
import colors from '../../constants/colors';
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
    <View style={[styles.header, isLarge ? styles.large : styles.small, actionLabel && styles.withAction, style]}>
      <View style={actionLabel ? styles.titleWithAction : undefined}>
        <AppText variant={isLarge ? 'heading' : 'subheading'}>{title}</AppText>
        {subtitle ? <AppText variant="muted">{subtitle}</AppText> : null}
      </View>

      {actionLabel ? (
        <Pressable
          accessibilityRole="button"
          onPress={onActionPress}
          style={({ pressed, hovered, focused }) => [
            styles.action,
            (pressed || hovered) && styles.actionActive,
            focused && styles.actionFocused,
          ]}
        >
          <AppText style={styles.actionLabel}>{actionLabel}</AppText>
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
  withAction: { alignItems: 'center', gap: rem(0.75) },
  titleWithAction: { flexShrink: 1 },
  action: {
    minHeight: 48,
    flexShrink: 1,
    justifyContent: 'center',
    paddingHorizontal: rem(0.875),
    paddingVertical: rem(0.5),
    borderRadius: rem(0.75),
    backgroundColor: colors.brand[50],
  },
  actionActive: { backgroundColor: colors.brand[100] },
  actionFocused: { outlineColor: colors.brand[700], outlineStyle: 'solid', outlineWidth: 2 },
  actionLabel: { fontFamily: fonts.bold, color: colors.brand[700], textAlign: 'center' },
});
