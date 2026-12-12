import { Platform } from 'react-native';

export const fonts = {
  regular: 'Nunito_400Regular',
  medium: 'Nunito_500Medium',
  semibold: 'Nunito_600SemiBold',
  bold: 'Nunito_700Bold',
  extrabold: 'Nunito_800ExtraBold',
};

// Preserve the existing scale: 14 points on native and 16 pixels on web.
const ROOT_FONT_SIZE = Platform.OS === 'web' ? 16 : 14;
export const rem = (value) => value * ROOT_FONT_SIZE;
