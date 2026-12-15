import { rem } from '../constants/typography';
import { useState } from 'react';
import { ScrollView, View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, EmptyState, ProgressBar } from '../components/common';
import { ItineraryHeader } from '../components/itinerary';
import { AddItemRow, CategoryBand, ItemGroup } from '../components/packing';
import { SCREEN_PADDING, TAB_BAR_HEIGHT } from '../constants/layout';
import colors from '../constants/colors';
import TripSelector from '../components/common/TripSelector';
import { confirmDelete } from '../utils/confirm';
import { DEFAULT_CATEGORY, useTrips } from '../context/TripsContext';
export default function PackingScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const {
    trips,
    selectedTrip,
    packingLists,
    togglePacked,
    addPackingItem,
    deletePackingItem,
    renamePackingItem,
  } = useTrips();

  // Keys are prefixed with the trip id so two trips with a category of the same
  // name (e.g. both have "Essentials") don't open/close or edit each other's rows.
  const [addingCategory, setAddingCategory] = useState(null); // `${tripId}:${category}` currently open
  const [activeMode, setActiveMode] = useState(null); // { group: `${tripId}:${category}:packed`, mode }

  // Ask before deleting, so a stray tap can't remove an item from the list
  const confirmDeleteItem = (trip, list, item) => {
    confirmDelete(
      'Delete this item?',
      `Remove "${item.title}" from your ${trip.destination} packing list?`,
      () => deletePackingItem(list.id, item.id)
    );
  };
  if (trips.length === 0) {
    return (
      <View style={styles.emptyScreen}>
        <EmptyState
          title="No trips yet"
          message="Use + New Trip on Home to create a trip and add things to bring."
          actionLabel="Go to Home"
          onActionPress={() => navigation.navigate('Home')}
        />
      </View>
    );
  }
  const categoryOf = (item) => item.category ?? DEFAULT_CATEGORY;
  const modeOf = (group) => (activeMode?.group === group ? activeMode.mode : null);
  const toggleMode = (group, mode) =>
    setActiveMode((current) =>
      current?.group === group && current.mode === mode
        ? null
        : {
            group,
            mode,
          }
    );
  return (
    <View style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 24,
        }}
      >
        <ItineraryHeader
          title="Packing List"
          dateLabel={selectedTrip?.destination}
          onBackPress={() => navigation.navigate('Home')}
        />

        <View
          style={{
            paddingHorizontal: SCREEN_PADDING,
          }}
        >
          <TripSelector showArrows />
          {[selectedTrip].filter(Boolean).map((trip, tripIndex) => {
            const list = packingLists.find((entry) => entry.tripId === trip.id);
            const items = list?.items ?? [];
            const packedCount = list?.packed ?? 0;
            // Keep the Essentials heading visible even when there are no items.
            const categories =
              items.length > 0 ? [...new Set(items.map(categoryOf))] : [DEFAULT_CATEGORY];
            return (
              <View key={trip.id} style={tripIndex === 0 ? styles.firstTrip : styles.nextTrip}>
                <AppText variant="heading" accessibilityRole="header" style={styles.tripTitle}>
                  {trip.destination}
                </AppText>
                {items.length > 0 && (
                  <View style={styles.progress}>
                    <AppText style={styles.progressLabel}>{packedCount} of {items.length} packed</AppText>
                    <ProgressBar value={packedCount / items.length} />
                  </View>
                )}

                {categories.map((category, index) => {
                  const inCategory = items.filter((item) => categoryOf(item) === category);
                  const packed = inCategory.filter((item) => item.packed);
                  const notPacked = inCategory.filter((item) => !item.packed);
                  const canAdd = category !== DEFAULT_CATEGORY;
                  const addingKey = `${trip.id}:${category}`;
                  const adding = canAdd && addingCategory === addingKey;
                  return (
                    <View
                      key={category}
                      style={index === 0 ? styles.firstCategory : styles.nextCategory}
                    >
                      <CategoryBand
                        title={category}
                        adding={adding}
                        onAddPress={canAdd ? () => setAddingCategory(adding ? null : addingKey) : undefined}
                      />
                      <View style={styles.divider} />

                      {adding ? (
                        <AddItemRow onAdd={(title) => addPackingItem(trip.id, title, category)} />
                      ) : null}

                      {inCategory.length === 0 ? (
                        <AppText variant="muted" style={styles.emptyMessage}>
                          This trip has no packing items.
                        </AppText>
                      ) : null}

                      <ItemGroup
                        title="Items Not Yet Packed"
                        packed={false}
                        items={notPacked}
                        mode={modeOf(`${trip.id}:${category}:notPacked`)}
                        onToggleMode={(mode) =>
                          toggleMode(`${trip.id}:${category}:notPacked`, mode)
                        }
                        onToggleItem={(item) => togglePacked(list.id, item.id)}
                        onDeleteItem={(item) => confirmDeleteItem(trip, list, item)}
                        onRenameItem={(item, title) => renamePackingItem(list.id, item.id, title)}
                      />

                      <ItemGroup
                        title="Items Already Packed"
                        packed
                        items={packed}
                        mode={modeOf(`${trip.id}:${category}:packed`)}
                        onToggleMode={(mode) => toggleMode(`${trip.id}:${category}:packed`, mode)}
                        onToggleItem={(item) => togglePacked(list.id, item.id)}
                        onDeleteItem={(item) => confirmDeleteItem(trip, list, item)}
                        onRenameItem={(item, title) => renamePackingItem(list.id, item.id, title)}
                      />
                    </View>
                  );
                })}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
const styles = StyleSheet.create({
  emptyScreen: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: SCREEN_PADDING,
  },
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  firstTrip: {
    marginTop: rem(1.5),
  },
  tripTitle: { color: colors.ink },
  progress: { gap: rem(0.375), marginTop: rem(0.375), marginBottom: rem(0.5) },
  progressLabel: { color: '#466358', fontSize: rem(0.875), lineHeight: rem(1.25) },
  nextTrip: {
    marginTop: rem(2.5),
  },
  firstCategory: {
    marginTop: rem(1),
  },
  nextCategory: {
    marginTop: rem(2.5),
  },
  divider: {
    marginTop: rem(0.75),
    height: 1,
    backgroundColor: '#D1D5DB',
  },
  emptyMessage: {
    marginTop: rem(2),
    textAlign: 'center',
  },
});
