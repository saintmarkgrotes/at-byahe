import { fonts, rem } from '../../constants/typography';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, TextInput, View, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ActionButton, AppText, EmptyState, Pill } from '../common';
import colors from '../../constants/colors';
import { createOfflineMapStore, downloadMapArea, findMapPlaces } from '../../maps/offlineMaps';
import OfflineMapCanvas from './OfflineMapCanvas';
const maps = createOfflineMapStore(AsyncStorage);
export default function MapPreview({ query }) {
  const [map, setMap] = useState(null);
  const [places, setPlaces] = useState([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState(query);
  const [searchedText, setSearchedText] = useState('');
  const [busy, setBusy] = useState('Loading saved map…');
  const [error, setError] = useState('');
  const operation = useRef(null);
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    let active = true;
    maps
      .load(query)
      .then((saved) => {
        if (active) setMap(saved);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setBusy('');
      });
    return () => {
      active = false;
      mounted.current = false;
      operation.current?.abort();
    };
  }, [query]);
  const run = async (label, action) => {
    if (operation.current || busy) return;
    const controller = new AbortController();
    operation.current = controller;
    setBusy(label);
    setError('');
    try {
      await action(controller.signal);
    } catch (err) {
      if (mounted.current && !controller.signal.aborted)
        setError(err.message || 'Could not load this map. Please try again.');
    } finally {
      if (operation.current === controller) operation.current = null;
      if (mounted.current) setBusy('');
    }
  };
  const findPlaces = () => {
    const text = searchText.trim();
    if (!text) {
      setError('Enter a place name or address to search.');
      return;
    }
    setSearchOpen(true);
    return run('Finding this location…', async (signal) => {
      setPlaces([]);
      setSearchedText(text);
      const results = await findMapPlaces(text, signal);
      if (!signal.aborted) setPlaces(results);
    });
  };
  const download = (place) =>
    run('Downloading and saving streets…', async (signal) => {
      const downloaded = await downloadMapArea(query, place, signal);
      if (signal.aborted) return;
      await maps.save(query, downloaded);
      if (mounted.current) {
        setMap(downloaded);
        setPlaces([]);
        setSearchOpen(false);
      }
    });
  return (
    <View>
      {map ? (
        <>
          <OfflineMapCanvas key={map.savedAt} map={map} />
          <AppText variant="subheading" style={styles.status}>
            Available offline
          </AppText>
          <AppText variant="muted" style={styles.placeLabel}>
            {map.place.label}
          </AppText>
          <AppText variant="caption" style={styles.savedDate}>
            Saved {new Date(map.savedAt).toLocaleDateString()} · Approx. 3 × 3 km
          </AppText>
          {!busy ? (
            <View style={styles.actions}>
              <Pill label="Update map" onPress={() => download(map.place)} />
              <Pill label="Change area" onPress={findPlaces} />
              <ActionButton
                action="delete"
                label="Remove download"
                onPress={() =>
                  run('Removing download…', async () => {
                    await maps.remove(query);
                    if (mounted.current) {
                      setMap(null);
                      setPlaces([]);
                      setSearchOpen(false);
                    }
                  })
                }
              />
            </View>
          ) : null}
        </>
      ) : !busy && !searchOpen ? (
        <EmptyState
          title="Save a map for offline use"
          message="Connect once to download streets around this location. Your saved map will be available here without internet."
          actionLabel="Find area to download"
          onActionPress={findPlaces}
        />
      ) : null}
      {searchOpen ? (
        <View style={styles.searchSection}>
          <AppText variant="subheading">Search for an area</AppText>
          <TextInput
            accessibilityLabel="Map area search"
            value={searchText}
            onChangeText={(text) => {
              setSearchText(text);
              setPlaces([]);
              setSearchedText('');
              setError('');
            }}
            editable={!busy}
            onSubmitEditing={findPlaces}
            returnKeyType="search"
            style={styles.searchInput}
          />
          <AppText variant="caption">
            Include the city or country for better matches. Searching needs an internet connection.
          </AppText>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{
              disabled: Boolean(busy) || !searchText.trim(),
            }}
            disabled={Boolean(busy) || !searchText.trim()}
            onPress={findPlaces}
            style={[
              styles.searchButton,
              {
                opacity: busy || !searchText.trim() ? 0.5 : 1,
              },
            ]}
          >
            <AppText style={styles.searchLabel}>Search areas</AppText>
          </Pressable>
          {!busy ? (
            <Pill
              label="Cancel selection"
              onPress={() => {
                setSearchOpen(false);
                setPlaces([]);
                setError('');
              }}
            />
          ) : null}
        </View>
      ) : null}
      {busy ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.brand[500]} />
          <AppText accessibilityLiveRegion="polite" variant="muted">
            {busy}
          </AppText>
          {busy !== 'Loading saved map…' && busy !== 'Removing download…' ? (
            <Pill label="Cancel" onPress={() => operation.current?.abort()} />
          ) : null}
        </View>
      ) : searchOpen && places.length > 0 ? (
        <View style={styles.results}>
          <AppText variant="subheading">Choose the area to save</AppText>
          <AppText variant="caption">
            {places.length} {places.length === 1 ? 'match' : 'matches'} for “{searchedText}”. Refine
            the search above if your place is missing.
          </AppText>
          {places.map((place, index) => (
            <Pressable
              key={`${place.lat},${place.lon},${index}`}
              accessibilityRole="button"
              accessibilityLabel={`Download map of ${place.label}`}
              onPress={() => download(place)}
              style={styles.result}
            >
              <AppText>{place.label}</AppText>
              <AppText variant="caption" style={styles.resultHint}>
                Download nearby streets · Approx. 3 × 3 km
              </AppText>
            </Pressable>
          ))}
        </View>
      ) : null}
      {error ? (
        <AppText accessibilityRole="alert" style={styles.error}>
          {error}
        </AppText>
      ) : null}
      <AppText variant="caption" style={styles.offlineHint}>
        Saved streets, waterways, and parks work offline. Download each stop before your trip.
        Directions require a separate maps app.
      </AppText>
      <AppText variant="caption" style={styles.mapsHint}>
        Google Maps downloads are separate from maps saved here. Use “Open in Google Maps” below to
        open that app.
      </AppText>
      <Pressable
        accessibilityRole="link"
        style={styles.attribution}
        onPress={() =>
          Linking.openURL('https://www.openstreetmap.org/copyright').catch(() =>
            setError('OpenStreetMap data © OpenStreetMap contributors, licensed under ODbL 1.0.')
          )
        }
      >
        <AppText variant="caption">© OpenStreetMap contributors · ODbL</AppText>
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  status: {
    marginTop: rem(1),
  },
  placeLabel: {
    marginTop: rem(0.25),
  },
  savedDate: {
    marginTop: rem(0.25),
  },
  actions: {
    marginTop: rem(0.75),
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: rem(0.75),
  },
  searchSection: {
    marginTop: rem(1),
    gap: rem(0.75),
  },
  searchInput: {
    borderRadius: rem(1),
    borderWidth: 1,
    borderColor: colors.brand[200],
    backgroundColor: colors.brand[50],
    paddingHorizontal: rem(1),
    paddingVertical: rem(0.75),
    fontFamily: fonts.regular,
    fontSize: rem(1),
    lineHeight: rem(1.5),
    color: colors.ink,
  },
  searchButton: {
    alignItems: 'center',
    borderRadius: 9999,
    backgroundColor: colors.brand[500],
    paddingHorizontal: rem(1),
    paddingVertical: rem(0.75),
  },
  searchLabel: {
    fontFamily: fonts.semibold,
    color: '#FFFFFF',
  },
  loading: {
    alignItems: 'center',
    gap: rem(0.75),
    borderRadius: rem(1),
    backgroundColor: colors.brand[50],
    padding: rem(1.5),
  },
  results: {
    marginTop: rem(1),
    gap: rem(0.75),
  },
  result: {
    borderRadius: rem(1),
    borderWidth: 1,
    borderColor: colors.brand[200],
    backgroundColor: colors.brand[50],
    padding: rem(1),
  },
  resultHint: {
    marginTop: rem(0.25),
  },
  error: {
    marginTop: rem(0.75),
    fontSize: rem(0.875),
    lineHeight: rem(1.25),
    color: '#EF4444',
  },
  offlineHint: {
    marginTop: rem(0.75),
  },
  mapsHint: {
    marginTop: rem(0.5),
  },
  attribution: {
    marginTop: rem(0.5),
    paddingVertical: rem(0.5),
  },
});
