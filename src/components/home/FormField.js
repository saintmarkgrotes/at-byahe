import { StyleSheet, View } from 'react-native';
import colors from '../../constants/colors';
import { fonts, rem } from '../../constants/typography';
import { AppText } from '../common';

// Shared text input appearance, with a red border for validation errors.
export const inputStyle = (hasError) => [styles.input, hasError && styles.inputError];

// A label above an input, with an optional hint or error message below it.
export default function FormField({ label, hint, error, style, children }) {
  return (
    <View style={[styles.field, style]}>
      <AppText style={styles.label}>{label}</AppText>
      {children}
      {error ? (
        <AppText style={styles.error}>{error}</AppText>
      ) : hint ? (
        <AppText variant="caption" style={styles.hint}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    borderRadius: rem(1),
    borderWidth: 1,
    borderColor: colors.brand[100],
    backgroundColor: colors.brand[50],
    paddingHorizontal: rem(1),
    paddingVertical: rem(0.75),
    fontFamily: fonts.regular,
    fontSize: rem(1),
    lineHeight: rem(1.5),
    color: colors.ink,
  },
  inputError: { borderColor: '#FCA5A5' },
  field: { marginTop: rem(1.25) },
  label: {
    marginBottom: rem(0.5),
    fontFamily: fonts.semibold,
    fontSize: rem(0.875),
    lineHeight: rem(1.25),
  },
  error: { marginTop: rem(0.25), fontSize: rem(0.75), lineHeight: rem(1), color: '#EF4444' },
  hint: { marginTop: rem(0.25) },
});
