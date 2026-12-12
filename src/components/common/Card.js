import { Pressable, StyleSheet, View } from 'react-native';
import colors from '../../constants/colors';
import { shadows } from '../../constants/shadows';
import { rem } from '../../constants/typography';

// White rounded surface. Becomes pressable when onPress is passed.
export default function Card({ onPress, style, children, ...props }) {
  if (onPress) {
    return (
      <Pressable
        {...props}
        onPress={onPress}
        style={(state) => [
          styles.card,
          state.pressed && styles.pressed,
          typeof style === 'function' ? style(state) : style,
        ]}
      >
        {children}
      </Pressable>
    );
  }
  return (
    <View {...props} style={[styles.card, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: rem(1.5),
    borderWidth: 1,
    borderColor: colors.brand[100],
    backgroundColor: '#FFFFFF',
    ...shadows.card,
  },
  pressed: { opacity: 0.9 },
});
