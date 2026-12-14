import { fonts, rem } from '../../constants/typography';
import colors from '../../constants/colors';
import { Pressable, View, StyleSheet } from 'react-native';
import { AppText } from '../common';

// iOS-style segmented control: a light gray track with a white pill on the active tab.
export default function SegmentTabs({ tabs, active, onChange }) {
  return (
    <View style={styles.track}>
      {tabs.map((tab) => {
        const isActive = tab === active;
        return (
          <Pressable
            key={tab}
            onPress={() => onChange(tab)}
            accessibilityRole="tab"
            accessibilityState={{
              selected: isActive,
            }}
            style={[styles.tab, isActive && styles.activeTab]}
          >
            <AppText style={[styles.label, isActive && styles.activeLabel]}>{tab}</AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    borderRadius: 18,
    backgroundColor: '#EEEEF0',
    padding: 4,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    paddingVertical: rem(0.625),
  },
  activeTab: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 2,
  },
  label: {
    fontFamily: fonts.medium,
    fontSize: rem(1),
    lineHeight: rem(1.5),
    color: colors.ink,
  },
  activeLabel: {
    fontFamily: fonts.semibold,
  },
});
