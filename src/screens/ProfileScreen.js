import { fonts, rem } from '../constants/typography';
import colors from '../constants/colors';
import { ScrollView, TextInput, View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '../components/common';
import { useTrips } from '../context/TripsContext';
import { SCREEN_PADDING, TAB_BAR_HEIGHT } from '../constants/layout';
export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { profile, updateProfile, trips, saving, saveError } = useTrips();
  return (
    <ScrollView
      style={styles.screen}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{
        paddingHorizontal: SCREEN_PADDING,
        paddingTop: insets.top + 24,
        paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 24,
      }}
    >
      <AppText variant="heading">Profile</AppText>
      <AppText variant="muted" style={styles.description}>
        Make this travel planner yours.
      </AppText>
      <View style={styles.nameSection}>
        <AppText variant="subheading">First name</AppText>
        <TextInput
          accessibilityLabel="First name"
          value={profile.firstName}
          onChangeText={updateProfile}
          maxLength={80}
          autoCapitalize="words"
          style={styles.nameInput}
        />
        <AppText variant="caption" style={styles.saveStatus}>
          {saveError
            ? 'Not saved. Use Retry saving above.'
            : saving
              ? 'Saving...'
              : 'Saved on this device'}
        </AppText>
      </View>
      <View style={styles.infoCard}>
        <AppText variant="subheading">Your offline planner</AppText>
        <AppText style={styles.tripCount}>
          {trips.length} saved trip{trips.length === 1 ? '' : 's'}
        </AppText>
        <AppText variant="muted" style={styles.infoText}>
          Trips, notes, and packing lists stay on this device. No account is needed. Clearing app
          data or uninstalling removes them; they do not sync to other devices.
        </AppText>
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  description: {
    marginTop: rem(0.5),
  },
  nameSection: {
    marginTop: rem(2),
  },
  nameInput: {
    marginTop: rem(0.75),
    borderRadius: rem(1),
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: rem(1),
    fontFamily: fonts.regular,
    fontSize: rem(1),
    lineHeight: rem(1.5),
    color: colors.ink,
  },
  saveStatus: {
    marginTop: rem(0.5),
  },
  infoCard: {
    marginTop: rem(2),
    borderRadius: rem(1),
    backgroundColor: colors.brand[100],
    padding: rem(1.25),
  },
  tripCount: {
    marginTop: rem(0.5),
  },
  infoText: {
    marginTop: rem(0.5),
  },
});
