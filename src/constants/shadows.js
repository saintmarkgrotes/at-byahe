import { Platform } from 'react-native';
import colors from './colors';

export const shadows = {
  card: Platform.select({
    web: { boxShadow: '0px 4px 6px -1px rgba(0,0,0,0.1), 0px 2px 4px -2px rgba(0,0,0,0.1)' },
    default: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.1,
      shadowRadius: 10,
      elevation: 6,
    },
  }),
  floating: Platform.select({
    web: { boxShadow: '0px 10px 15px -3px rgba(0,0,0,0.1), 0px 4px 6px -4px rgba(0,0,0,0.1)' },
    default: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 10,
      elevation: 8,
    },
  }),
  trip: Platform.select({
    web: {
      boxShadow: '0px 10px 15px -3px rgba(11,138,91,0.3), 0px 4px 6px -4px rgba(11,138,91,0.3)',
    },
    default: {
      shadowColor: colors.brand[600],
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 10,
      elevation: 8,
    },
  }),
};
