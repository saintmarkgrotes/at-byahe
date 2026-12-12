import { shadows } from '../../constants/shadows';
import { rem } from '../../constants/typography';
import colors from '../../constants/colors';
import { View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SCREEN_PADDING } from '../../constants/layout';
import TabBarItem from './TabBarItem';

// Custom `tabBar` for React Navigation's bottom tabs: a floating white pill.
// Icon and label come from each screen's `options` in src/navigation/tabs.js.
export default function FloatingTabBar({ state, descriptors, navigation }) {
  const insets = useSafeAreaInsets();
  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.container,
        {
          bottom: Math.max(insets.bottom, 12),
        },
      ]}
    >
      <View style={styles.bar}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const focused = state.index === index;
          const handlePress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };
          return (
            <TabBarItem
              key={route.key}
              icon={options.tabBarIcon}
              label={options.tabBarLabel ?? route.name}
              focused={focused}
              onPress={handlePress}
              onLongPress={() =>
                navigation.emit({
                  type: 'tabLongPress',
                  target: route.key,
                })
              }
            />
          );
        })}
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    paddingHorizontal: SCREEN_PADDING,
  },
  bar: {
    flexDirection: 'row',
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: colors.brand[100],
    backgroundColor: '#FFFFFF',
    paddingHorizontal: rem(0.75),
    paddingVertical: rem(0.75),
    ...shadows.floating,
  },
});
