import { isLoaded } from 'expo-font';
import { StyleSheet, Text } from 'react-native';
import colors from '../../constants/colors';
import { fonts, rem } from '../../constants/typography';

// Every piece of text in the app goes through here so fonts and colors stay consistent.
export default function AppText({ variant = 'body', style, children, ...props }) {
  const resolvedStyle = StyleSheet.flatten([styles[variant] ?? styles.body, style]);
  // Keep the system fallback usable if loading a bundled font failed.
  const { fontFamily, ...fallbackStyle } = resolvedStyle;
  const fontUnavailable = Object.values(fonts).includes(fontFamily) && !isLoaded(fontFamily);
  return (
    <Text {...props} style={fontUnavailable ? fallbackStyle : resolvedStyle}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  display: { fontFamily: fonts.extrabold, fontSize: 34, lineHeight: 40, color: colors.ink },
  heading: {
    fontFamily: fonts.semibold,
    fontSize: rem(1.5),
    lineHeight: rem(2),
    color: colors.brand[600],
  },
  subheading: {
    fontFamily: fonts.semibold,
    fontSize: rem(1),
    lineHeight: rem(1.5),
    color: colors.brand[600],
  },
  body: { fontFamily: fonts.regular, fontSize: rem(1), lineHeight: rem(1.5), color: colors.ink },
  muted: {
    fontFamily: fonts.regular,
    fontSize: rem(0.875),
    lineHeight: rem(1.25),
    color: colors.muted,
  },
  caption: {
    fontFamily: fonts.regular,
    fontSize: rem(0.75),
    lineHeight: rem(1),
    color: colors.muted,
  },
});
