import { Pressable, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import colors from '../../constants/colors';

const EDGE_FADE = ['#FFFFFF', 'rgba(255, 255, 255, 0)'];

export default function CarouselArrow({ previous = false, fadeWidth, bottomInset = 0, disabled, onPress }) {
  const Icon = previous ? ChevronLeft : ChevronRight;
  return (
    <View pointerEvents="box-none" style={[styles.edge, { bottom: bottomInset }, previous ? styles.left : styles.right]}>
      <LinearGradient
        pointerEvents="none"
        colors={EDGE_FADE}
        start={{ x: previous ? 0 : 1, y: 0.5 }}
        end={{ x: previous ? 1 : 0, y: 0.5 }}
        style={[styles.fade, { width: fadeWidth }, previous ? styles.left : styles.right]}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={previous ? 'Previous upcoming trip' : 'Next upcoming trip'}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onPress}
        style={({ pressed, hovered, focused }) => [
          styles.arrow,
          disabled && styles.arrowDisabled,
          !disabled && (pressed || hovered) && styles.arrowActive,
          focused && styles.arrowFocused,
        ]}
      >
        <Icon size={24} color={disabled ? colors.muted : colors.brand[700]} aria-hidden />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  edge: { position: 'absolute', top: 0, justifyContent: 'center', zIndex: 1 },
  left: { left: 0 },
  right: { right: 0 },
  fade: { position: 'absolute', top: 0, bottom: 0 },
  arrow: {
    width: 48,
    height: 48,
    marginHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.brand[200],
    backgroundColor: '#FFFFFF',
  },
  arrowDisabled: { borderColor: '#E3EAE6', backgroundColor: '#F7F9F8' },
  arrowActive: { backgroundColor: colors.brand[100] },
  arrowFocused: { outlineColor: colors.brand[700], outlineStyle: 'solid', outlineWidth: 2 },
});
