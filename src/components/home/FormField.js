import { StyleSheet, View } from 'react-native';
import colors from '../../constants/colors';
import { fonts, rem } from '../../constants/typography';
import { cn } from '../../utils/cn';
import { AppText } from '../common';

// Style for every text box in the New Trip form (red border when it has an error)
export const inputClassName = (hasError) =>
  cn(
    'rounded-2xl border bg-brand-50 px-4 py-3 font-sans text-base text-ink',
    hasError ? 'border-red-300' : 'border-brand-100'
  );

// A label above an input, with an optional hint or error message below it
export default function FormField({ label, hint, error, className, style, children }) {
  return (
    <View className={cn('mt-5', className)} style={style}>
      <AppText className="mb-2 font-sans-semibold text-sm">{label}</AppText>
      {children}
      {error ? (
        <AppText className="mt-1 text-xs text-red-500">{error}</AppText>
      ) : hint ? (
        <AppText variant="caption" className="mt-1">
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}
export const inputStyle = (hasError) => [styles.input, hasError && styles.inputError];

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
    color: colors.ink
  },
  inputError: {
    borderColor: '#FCA5A5'
  }
});
