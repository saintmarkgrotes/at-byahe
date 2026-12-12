import { fonts, rem } from '../../constants/typography';
import colors from '../../constants/colors';
import { Pressable, View, StyleSheet } from 'react-native';
import { AppText } from '../common';

// Row of equal-width pills (Itinerary / Map / Notes). The active one is green.
export default function SegmentTabs({ tabs, active, onChange }) {
  return (
    <View style={styles.tabs}>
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
            style={[styles.tab, isActive ? styles.activeTab : styles.inactiveTab]}
          >
            <AppText style={[styles.label, isActive ? styles.activeLabel : styles.inactiveLabel]}>
              {tab}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
const styles = StyleSheet.create({
  tabs: {
    flexDirection: 'row',
    gap: rem(0.75),
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    borderRadius: 9999,
    paddingVertical: rem(0.75),
  },
  activeTab: {
    backgroundColor: colors.brand[500],
  },
  inactiveTab: {
    backgroundColor: '#E5E7EB',
  },
  label: {
    fontFamily: fonts.medium,
    fontSize: rem(1),
    lineHeight: rem(1.5),
  },
  activeLabel: {
    color: '#FFFFFF',
  },
  inactiveLabel: {
    color: colors.muted,
  },
});
