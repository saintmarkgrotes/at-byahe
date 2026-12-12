import { fonts, rem } from '../../constants/typography';
import colors from '../../constants/colors';
import { View, StyleSheet } from 'react-native';
import { ActionButton, AppText } from '../common';
import PackingItemRow from './PackingItemRow';

// "Items Already Packed" / "Items Not Yet Packed": a heading with Edit + Delete, then the rows.
// `mode` is 'delete', 'edit' or null. Pressing the active button again ("Done") turns it off.
export default function ItemGroup({
  title,
  packed,
  items,
  mode,
  onToggleMode,
  onToggleItem,
  onDeleteItem,
  onRenameItem,
}) {
  if (items.length === 0) return null;
  return (
    <View style={styles.group}>
      <View style={styles.header}>
        <AppText style={[styles.title, packed ? styles.packedTitle : styles.unpackedTitle]}>
          {title}
        </AppText>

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
      </View>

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
    marginTop: rem(2),
  },
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: rem(0.5),
  },
  title: {
    flexShrink: 1,
    fontFamily: fonts.semibold,
    fontSize: rem(1.25),
    lineHeight: rem(1.75),
  },
  packedTitle: {
    color: colors.brand[600],
  },
  unpackedTitle: {
    color: 'rgba(28, 36, 32, 0.6)',
  },
  actions: {
    flexDirection: 'row',
    gap: rem(0.5),
  },
});
