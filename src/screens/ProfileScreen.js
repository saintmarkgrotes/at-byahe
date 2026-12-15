import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Pencil, Plane, UserRound } from 'lucide-react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { AppText } from '../components/common';
import ProfileTrips from '../components/profile/ProfileTrips';
import colors from '../constants/colors';
import { SCREEN_PADDING, TAB_BAR_HEIGHT } from '../constants/layout';
import { fonts, rem } from '../constants/typography';
import { useTrips } from '../context/TripsContext';

// Profile header with the traveler's initial and name, followed by their trips.
export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { profile, updateProfile, saving, saveError } = useTrips();
  // Keep edits here until Save so Cancel leaves the name on Home unchanged.
  const [draft, setDraft] = useState(null);
  const name = profile.firstName.trim();
  // Use the first letter in the profile picture. If there is no name, show a person icon.
  const initial = Array.from(name)[0]?.toUpperCase();

  // Ignore blank names and only save when the name has changed.
  const saveName = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    if (trimmed !== name) updateProfile(trimmed);
    setDraft(null);
  };

  // Leave room for the tabs at the bottom so they do not cover the last trip.
  return (
    <ScrollView
      style={styles.screen}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
      contentContainerStyle={{ paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 24 }}
    >
      <LinearGradient colors={['#FFFFFF', colors.mint]} style={{ paddingTop: insets.top + 40 }}>
        <View style={styles.header}>
          <View style={styles.row}>
            <AppText variant="display" accessibilityRole="header">
              Profile
            </AppText>
            {/* The little plane is just decoration. It does not need to be read or tapped. */}
            <View style={styles.route} aria-hidden pointerEvents="none">
              <Svg width={104} height={44}>
                <Circle cx={5} cy={30} r={4} fill={colors.brand[500]} />
                <Path
                  d="M13 30 C31 30 57 4 42 7 C22 11 49 59 99 21"
                  stroke={colors.brand[600]}
                  strokeWidth={1.8}
                  strokeDasharray="4 5"
                  strokeLinecap="round"
                  fill="none"
                />
              </Svg>
              <Plane color={colors.brand[700]} size={26} strokeWidth={1.75} />
            </View>
          </View>

          {/* Show the saved name until the user taps Edit name. */}
          {draft === null ? (
            <View style={styles.identity}>
              <View style={styles.avatar} aria-hidden>
                {initial ? (
                  <AppText style={styles.initial}>{initial}</AppText>
                ) : (
                  <UserRound size={28} color={colors.brand[700]} />
                )}
              </View>
              <View style={styles.details}>
                <AppText style={styles.name}>{name || 'Traveler'}</AppText>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setDraft(name)}
                  style={({ pressed }) => [styles.edit, pressed && styles.pressed]}
                >
                  <Pencil size={16} color={colors.brand[700]} aria-hidden />
                  <AppText style={styles.link}>Edit name</AppText>
                </Pressable>
              </View>
            </View>
          ) : (
            <View style={styles.editor}>
              <AppText style={styles.label}>First name</AppText>
              <TextInput
                accessibilityLabel="First name"
                autoFocus
                autoCapitalize="words"
                maxLength={80}
                value={draft}
                onChangeText={setDraft}
                onSubmitEditing={saveName}
                returnKeyType="done"
                style={styles.input}
              />
              {/* Tell the user what to fix if the name box is empty or only has spaces. */}
              {!draft.trim() && (
                <AppText accessibilityRole="alert" style={styles.error}>
                  Enter your first name.
                </AppText>
              )}
              {/* Cancel drops what was typed. Save name and the keyboard's Done key do the same job. */}
              <View style={styles.actions}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setDraft(null)}
                  style={({ pressed }) => [styles.button, pressed && styles.pressed]}
                >
                  <AppText style={styles.label}>Cancel</AppText>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  disabled={!draft.trim()}
                  accessibilityState={{ disabled: !draft.trim() }}
                  onPress={saveName}
                  style={({ pressed }) => [
                    styles.button,
                    styles.save,
                    !draft.trim() && styles.disabled,
                    pressed && styles.pressed,
                  ]}
                >
                  <AppText style={styles.saveLabel}>Save name</AppText>
                </Pressable>
              </View>
            </View>
          )}
          {/* Let the user know while the name is saving or if they need to try again. */}
          {saveError || saving ? (
            <AppText
              accessibilityLiveRegion="polite"
              style={saveError ? styles.error : styles.label}
            >
              {saveError ? 'Changes not saved. Tap Retry saving above.' : 'Saving…'}
            </AppText>
          ) : null}
        </View>
      </LinearGradient>
      {/* Show saved and completed trips below the profile details. */}
      <ProfileTrips />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFFFF' },
  header: {
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
    paddingHorizontal: SCREEN_PADDING,
    paddingBottom: 24,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  route: { flexDirection: 'row', alignItems: 'flex-start' },
  identity: { marginTop: 24, flexDirection: 'row', alignItems: 'center', gap: 16 },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: { fontFamily: fonts.extrabold, fontSize: 32, lineHeight: 42, color: colors.brand[700] },
  details: { flex: 1 },
  name: { fontFamily: fonts.bold, fontSize: rem(1.5), lineHeight: rem(2) },
  edit: {
    alignSelf: 'flex-start',
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  link: { fontFamily: fonts.bold, color: colors.brand[700] },
  editor: { marginTop: 20, gap: 8 },
  label: { fontFamily: fonts.bold },
  input: {
    minHeight: 52,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.brand[700],
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontFamily: fonts.regular,
    fontSize: rem(1.125),
    color: colors.ink,
  },
  error: { color: '#991B1B' },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 4,
  },
  button: { minHeight: 48, paddingHorizontal: 20, justifyContent: 'center', borderRadius: 9999 },
  save: { backgroundColor: colors.brand[700] },
  saveLabel: { color: '#FFFFFF', fontFamily: fonts.bold },
  disabled: { backgroundColor: '#586961' },
  pressed: { opacity: 0.7 },
});
