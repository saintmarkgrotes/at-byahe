import { fonts, rem } from '../../constants/typography';
import { Pressable, StyleSheet } from 'react-native';
import colors from '../../constants/colors';
import { AppText } from '../common';
export default function TabBarItem({ icon: Icon, label, focused, onPress, onLongPress }) {
  const color = focused ? colors.brand[600] : colors.inactive;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{
        selected: focused,
      }}
      onPress={onPress}
      onLongPress={onLongPress}
      style={styles.tab}
    >
      <Icon size={30} color={color} strokeWidth={1.75} />
      <AppText style={[styles.label, focused ? styles.focusedLabel : styles.inactiveLabel]}>
        {label}
      </AppText>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: rem(0.25),
    paddingVertical: rem(0.25),
  },
  label: {
    fontSize: 11,
    lineHeight: undefined,
  },
  focusedLabel: {
    fontFamily: fonts.bold,
    color: colors.brand[600],
  },
  inactiveLabel: {
    fontFamily: fonts.medium,
    color: colors.inactive,
  },
});
