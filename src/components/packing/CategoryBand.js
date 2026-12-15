import { StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import colors from '../../constants/colors';
import { AppText } from '../common';

// Mint title band for a packing category.
export default function CategoryBand({ title }) {
  return (
    <LinearGradient
      colors={[colors.mint, 'rgba(200,245,223,0)']}
      start={{
        x: 0,
        y: 0,
      }}
      end={{
        x: 1,
        y: 0,
      }}
      style={{
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <AppText variant="display" style={styles.title}>
        {title}
      </AppText>
    </LinearGradient>
  );
}
const styles = StyleSheet.create({
  title: {
    flexShrink: 1,
    color: colors.brand[600],
  },
});
