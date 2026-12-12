import { rem } from '../../constants/typography';
import { Pressable, TextInput, View, StyleSheet } from 'react-native';
import { Plus, X } from 'lucide-react-native';
import colors from '../../constants/colors';
import { AppText } from '../common';
import { inputStyle } from './FormField';

// Type something, press Add (or the keyboard's return key) and it becomes a removable chip.
// The parent owns both the list (`items`) and the box text (`text`).
export default function ChipInput({ items, onChange, text, onChangeText, accessibilityLabel }) {
  const addItem = () => {
    const value = text.trim();
    if (!value) return;
    const isDuplicate = items.some((item) => item.toLowerCase() === value.toLowerCase());
    if (!isDuplicate) onChange([...items, value]);
    onChangeText('');
  };
  const removeItem = (index) => onChange(items.filter((_, i) => i !== index));
  return (
    <View>
      <View style={styles.inputRow}>
        <TextInput
          value={text}
          onChangeText={onChangeText}
          onSubmitEditing={addItem}
          submitBehavior="submit"
          returnKeyType="done"
          accessibilityLabel={accessibilityLabel}
          style={[styles.input, inputStyle(false)]}
        />
        <Pressable
          onPress={addItem}
          accessibilityRole="button"
          accessibilityLabel="Add"
          style={styles.addButton}
        >
          <Plus size={20} color="#FFFFFF" strokeWidth={2} />
        </Pressable>
      </View>

      {items.length > 0 && (
        <View style={styles.chips}>
          {items.map((item, index) => (
            <View key={`${item}-${index}`} style={styles.chip}>
              <AppText style={styles.chipLabel}>{item}</AppText>
              <Pressable
                onPress={() => removeItem(index)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={`Remove ${item}`}
              >
                <X size={14} color={colors.brand[600]} strokeWidth={2} />
              </Pressable>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  inputRow: {
    flexDirection: 'row',
    gap: rem(0.5),
  },
  input: {
    flex: 1,
  },
  addButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: rem(1),
    backgroundColor: colors.brand[500],
    paddingHorizontal: rem(1),
  },
  chips: {
    marginTop: rem(0.75),
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: rem(0.5),
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rem(0.375),
    borderRadius: 9999,
    backgroundColor: colors.brand[100],
    paddingVertical: rem(0.375),
    paddingLeft: rem(0.75),
    paddingRight: rem(0.5),
  },
  chipLabel: {
    fontSize: rem(0.875),
    lineHeight: rem(1.25),
    color: colors.brand[700],
  },
});
