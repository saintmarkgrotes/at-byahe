import { fonts, rem } from '../../constants/typography';
import colors from '../../constants/colors';
import { useState } from 'react';
import { Pressable, View, StyleSheet } from 'react-native';
import { ActionButton, AppText } from '../common';
import AddItemRow from './AddItemRow';
import PackingItemRow from './PackingItemRow';

// Manage items in the unpacked group. Packed items can still be unchecked.
// `mode` is 'delete', 'edit' or null. Pressing the active button again ("Done") turns it off.
export default function ItemGroup({
  title,
  packed,
  items,
  onAddItem,
  mode,
  onToggleMode,
  onToggleItem,
  onDeleteItem,
  onRenameItem,
}) {
  const [adding, setAdding] = useState(false);
  if (packed && items.length === 0) return null;
  return (
    <View style={[styles.group, packed && styles.packedGroup]}>
      <View style={styles.header}>
        <View style={styles.heading}>
          <AppText accessibilityRole="header" style={[styles.title, packed && styles.packedTitle]}>
            {title}
          </AppText>
          <AppText style={styles.count}>{items.length}</AppText>
        </View>

        {onAddItem && (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: adding }}
            onPress={() => setAdding((open) => !open)}
            style={({ pressed, hovered, focused }) => [
              styles.add,
              (pressed || hovered) && styles.addActive,
              focused && styles.focused,
            ]}
          >
            <AppText style={styles.addLabel}>{adding ? 'Cancel' : 'Add'}</AppText>
          </Pressable>
        )}
        {!packed && items.length > 0 && (
          <View style={styles.actions}>
            <ActionButton
              action="edit"
              size="sm"
              active={mode === 'edit'}
              onPress={() => onToggleMode('edit')}
            />
            <ActionButton
              action="delete"
              size="sm"
              active={mode === 'delete'}
              onPress={() => onToggleMode('delete')}
            />
          </View>
        )}
      </View>

      {adding && onAddItem && (
        <AddItemRow
          onAdd={(name) => {
            onAddItem(name);
            setAdding(false);
          }}
        />
      )}
      {items.length === 0 && !adding && (
        <AppText style={styles.empty}>Nothing left to pack.</AppText>
      )}

      {items.map((item) => (
        <PackingItemRow
          key={item.id}
          item={item}
          showDelete={mode === 'delete'}
          editMode={mode === 'edit'}
          onToggle={() => onToggleItem(item)}
          onDelete={() => onDeleteItem(item)}
          onRename={(title) => onRenameItem(item, title)}
        />
      ))}
    </View>
  );
}
const styles = StyleSheet.create({
  group: {
    marginTop: rem(1.25),
    borderWidth: 1,
    borderColor: '#DCE8E1',
    borderRadius: rem(1),
    paddingHorizontal: rem(0.875),
    backgroundColor: '#FFFFFF',
  },
  packedGroup: { backgroundColor: colors.brand[50], borderColor: colors.brand[100] },
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: rem(0.5),
    paddingVertical: rem(0.75),
  },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
  title: {
    flexShrink: 1,
    fontFamily: fonts.bold,
    fontSize: rem(1.125),
    lineHeight: rem(1.5),
    color: colors.ink,
  },
  packedTitle: { color: colors.brand[700] },
  count: {
    color: '#466358',
    backgroundColor: colors.brand[100],
    borderRadius: 999,
    paddingHorizontal: 8,
    fontFamily: fonts.bold,
  },
  actions: {
    flexDirection: 'row',
    gap: rem(0.5),
  },
  add: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: rem(1),
    borderRadius: rem(0.75),
    backgroundColor: colors.brand[700],
  },
  addLabel: { fontFamily: fonts.bold, color: '#FFFFFF' },
  addActive: { backgroundColor: '#075D3E' },
  focused: { outlineColor: colors.brand[700], outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 2 },
  empty: { color: '#466358', paddingBottom: rem(0.75) },
});
