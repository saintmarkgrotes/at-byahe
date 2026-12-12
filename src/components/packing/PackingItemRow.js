import { fonts, rem } from '../../constants/typography';
/* eslint-disable react-hooks/static-components -- getPackingIcon selects existing imported icons; it does not create components. */
import { Pressable, TextInput, View, StyleSheet } from 'react-native';
import { Check } from 'lucide-react-native';
import colors from '../../constants/colors';
import { getPackingIcon } from '../../utils/packingIcons';
import { ActionButton, AppText } from '../common';

// One item: checkbox, icon and name. Tap the row to pack / unpack it.
// In edit mode the name becomes a text box; in delete mode a trash button appears.
export default function PackingItemRow({
  item,
  showDelete,
  editMode,
  onToggle,
  onDelete,
  onRename,
}) {
  const Icon = getPackingIcon(item.title);
  const nameStyle = item.packed ? styles.packedName : styles.unpackedName;
  return (
    <View style={styles.row}>
      <Pressable
        onPress={editMode ? undefined : onToggle}
        accessibilityRole="checkbox"
        accessibilityState={{
          checked: item.packed,
        }}
        style={[styles.item, item.packed ? styles.packedItem : styles.unpackedItem]}
      >
        {item.packed ? (
          <View style={styles.checkedBox}>
            <Check size={16} color="#FFFFFF" strokeWidth={3} />
          </View>
        ) : (
          <View style={styles.uncheckedBox}>
            <Check size={14} color="#D1D5DB" strokeWidth={2.5} />
          </View>
        )}

        <View style={styles.icon}>
          <Icon
            size={26}
            color={item.packed ? colors.brand[600] : colors.inactive}
            strokeWidth={1.5}
          />
        </View>

        {editMode ? (
          <TextInput
            defaultValue={item.title}
            onChangeText={onRename} // empty names are ignored, so the old name stays
            accessibilityLabel="Item name"
            style={[styles.nameInput, nameStyle]}
          />
        ) : (
          <AppText numberOfLines={1} style={[styles.name, nameStyle]}>
            {item.title}
          </AppText>
        )}
      </Pressable>

      {showDelete ? (
        <ActionButton
          action="delete"
          iconOnly
          onPress={onDelete}
          accessibilityLabel={`Delete ${item.title}`}
        />
      ) : null}
    </View>
  );
}
const styles = StyleSheet.create({
  packedName: {
    fontFamily: fonts.bold,
    color: colors.brand[700],
  },
  unpackedName: {
    fontFamily: fonts.medium,
    color: colors.muted,
  },
  row: {
    marginLeft: rem(3),
    marginTop: rem(0.75),
    flexDirection: 'row',
    alignItems: 'center',
    gap: rem(0.5),
  },
  item: {
    height: 52,
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: rem(1),
    borderWidth: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: rem(1),
  },
  packedItem: {
    borderColor: colors.brand[200],
  },
  unpackedItem: {
    borderColor: '#E5E7EB',
  },
  checkedBox: {
    height: rem(1.5),
    width: rem(1.5),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: rem(0.375),
    backgroundColor: colors.brand[600],
  },
  uncheckedBox: {
    height: rem(1.5),
    width: rem(1.5),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: rem(0.375),
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  icon: {
    marginHorizontal: rem(1),
    width: rem(2),
    alignItems: 'center',
  },
  nameInput: {
    flex: 1,
    borderBottomWidth: 1,
    borderColor: colors.brand[200],
    paddingVertical: rem(0.25),
    fontFamily: fonts.regular,
    fontSize: rem(1),
    lineHeight: rem(1.5),
  },
  name: {
    flex: 1,
  },
});
