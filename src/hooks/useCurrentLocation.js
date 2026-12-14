import { useCallback, useEffect, useState } from 'react';
import * as Location from 'expo-location';

// Asks for foreground location permission, then reads the device position once.
// status: 'loading' | 'ready' | 'denied' | 'error'
export default function useCurrentLocation() {
  const [state, setState] = useState({ status: 'loading', place: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          if (!cancelled) setState({ status: 'denied', place: null });
          return;
        }
        const position = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        const { latitude: lat, longitude: lon } = position.coords;
        let name = 'Current location';
        try {
          // Not available on web; the weather still works without a place name.
          const [address] = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lon });
          name = address?.city || address?.subregion || address?.region || name;
        } catch {
          // keep the fallback name
        }
        if (!cancelled) setState({ status: 'ready', place: { lat, lon, name } });
      } catch {
        if (!cancelled) setState({ status: 'error', place: null });
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setState({ status: 'loading', place: null });
    setAttempt((value) => value + 1);
  }, []);

  return { ...state, retry };
}