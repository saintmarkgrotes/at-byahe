import { Pressable, StyleSheet } from 'react-native';
import { Check, Pencil, Trash2 } from 'lucide-react-native';
import { shadows } from '../../constants/shadows';
import { fonts, rem } from '../../constants/typography';
import AppText from './AppText';

const ACTIONS = {
  edit: { label: 'Edit', icon: Pencil, color: '#1D4ED8' },
  delete: { label: 'Delete', icon: Trash2, color: '#B91C1C' },
};

// Shared edit/delete controls, including compact row actions and packing mode toggles.
export default function ActionButton({
  action,
  onPress,
  label,
  active,
  iconOnly = false,
  size = 'md',
  accessibilityLabel,
}) {
  const appearance = ACTIONS[action];
  const Icon = active ? Check : appearance.icon;
  const text = active ? 'Done' : (label ?? appearance.label);
  const small = size === 'sm';
  return (
    <Pressable
      onPress={onPress}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? text}
      accessibilityState={active === undefined ? undefined : { selected: active }}
      style={({ pressed }) => [
        styles.button,
        small ? styles.small : styles.medium,
        iconOnly ? (small ? styles.smallIcon : styles.mediumIcon) : styles.withLabel,
        action === 'edit' ? styles.edit : styles.delete,
        pressed && (action === 'edit' ? styles.editPressed : styles.deletePressed),
      ]}
    >
      <Icon size={small ? 14 : 16} color={appearance.color} strokeWidth={1.75} />
      {!iconOnly ? (
        <AppText
          style={[
            styles.label,
            small ? styles.smallLabel : styles.mediumLabel,
            { color: appearance.color },
          ]}
        >
          {text}
        </AppText>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: rem(0.375),
    borderRadius: 9999,
    ...shadows.card,
  },
  small: { height: rem(1.75), paddingVertical: 0 },
  medium: { minHeight: rem(2.5), paddingVertical: rem(0.5) },
  smallIcon: { width: rem(1.75), paddingHorizontal: 0 },
  mediumIcon: { width: rem(2.5), paddingHorizontal: rem(0.5) },
  withLabel: { paddingHorizontal: rem(0.75) },
  edit: { backgroundColor: '#EFF6FF' },
  editPressed: { backgroundColor: '#DBEAFE' },
  delete: { backgroundColor: '#FEF2F2' },
  deletePressed: { backgroundColor: '#FEE2E2' },
  label: { fontFamily: fonts.medium },
  smallLabel: { fontSize: rem(0.75), lineHeight: rem(1) },
  mediumLabel: { fontSize: rem(0.875), lineHeight: rem(1.25) },
});
