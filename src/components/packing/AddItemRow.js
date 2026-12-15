import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { fonts, rem } from '../../constants/typography';
import colors from '../../constants/colors';
import { AppText } from '../common';

export default function AddItemRow({ onAdd }) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const submitItem = () => {
    const title = name.trim();
    if (!title) {
      setError('Enter an item name.');
      return;
    }
    onAdd(title);
  };

  return (
    <View style={styles.form}>
      <AppText style={styles.label}>Item name</AppText>
      <TextInput
        accessibilityLabel="Item name"
        autoFocus
        value={name}
        onChangeText={(text) => {
          setName(text);
          setError('');
        }}
        onSubmitEditing={submitItem}
        returnKeyType="done"
        style={[styles.input, error && styles.inputError]}
      />
      {error ? <AppText accessibilityRole="alert" style={styles.error}>{error}</AppText> : null}
      <Pressable
        accessibilityRole="button"
        onPress={submitItem}
        style={({ pressed, hovered, focused }) => [
          styles.submit,
          (pressed || hovered) && styles.pressed,
          focused && styles.focused,
        ]}
      >
        <AppText style={styles.submitLabel}>Add item</AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 8, paddingBottom: rem(0.875) },
  label: { fontFamily: fonts.bold },
  input: {
    minHeight: 48,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#64776C',
    color: colors.ink,
    fontFamily: fonts.regular,
    fontSize: rem(1),
  },
  inputError: { borderColor: '#B42318' },
  error: { color: '#B42318' },
  submit: {
    alignSelf: 'flex-start',
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: rem(1),
    borderRadius: rem(0.75),
    backgroundColor: colors.brand[700],
  },
  submitLabel: { fontFamily: fonts.bold, color: '#FFFFFF' },
  pressed: { backgroundColor: '#075D3E' },
  focused: { outlineColor: colors.brand[700], outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 2 },
});
