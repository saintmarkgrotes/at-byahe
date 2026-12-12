import { Pressable, StyleSheet, View } from 'react-native';
import colors from '../../constants/colors';
import { shadows } from '../../constants/shadows';
import { fonts, rem } from '../../constants/typography';
import AppText from './AppText';

// Small rounded label with an optional icon. Used for badges, chips and quick actions.
export default function Pill({
  icon: Icon,
  label,
  size = 'sm',
  tone = 'neutral',
  onPress,
  style,
  accessibilityState,
}) {
  const small = size === 'sm';
  const brand = tone === 'brand';
  const Wrapper = onPress ? Pressable : View;
  return (
    <Wrapper
      onPress={onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityState={accessibilityState}
      style={[styles.pill, small ? styles.small : styles.medium, style]}
    >
      {Icon ? (
        <Icon
          size={small ? 14 : 22}
          color={brand ? colors.brand[600] : colors.ink}
          strokeWidth={1.75}
        />
      ) : null}
      <AppText
        style={[
          styles.label,
          small ? styles.smallLabel : styles.mediumLabel,
          brand ? styles.brandLabel : styles.neutralLabel,
        ]}
      >
        {label}
      </AppText>
    </Wrapper>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: 9999,
    backgroundColor: '#FFFFFF',
    ...shadows.card,
  },
  small: { gap: rem(0.375), paddingHorizontal: rem(0.75), paddingVertical: rem(0.375) },
  medium: { gap: rem(0.5), paddingHorizontal: rem(1), paddingVertical: rem(0.625) },
  label: { fontFamily: fonts.medium },
  smallLabel: { fontSize: rem(0.75), lineHeight: rem(1) },
  mediumLabel: { fontSize: rem(1), lineHeight: rem(1.5) },
  brandLabel: { color: colors.brand[600] },
  neutralLabel: { color: colors.ink },
});
