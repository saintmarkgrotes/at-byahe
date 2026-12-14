import { useCallback, useEffect, useState } from 'react';
import { coordKey, fetchWeatherAt, getCachedWeather } from '../utils/weather';

// Loads current weather for a place: { lat, lon, name }.
// status: 'idle' (no place yet) | 'loading' | 'ready' | 'error'
export default function useWeather(place) {
  const key = place ? coordKey(place) : '';
  const [result, setResult] = useState({ key: '', status: 'loading', data: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!place || getCachedWeather(key)) return undefined;
    const controller = new AbortController();
    fetchWeatherAt(place, { signal: controller.signal })
      .then((data) => setResult({ key, status: 'ready', data }))
      .catch(() => {
        if (!controller.signal.aborted) setResult({ key, status: 'error', data: null });
      });
    return () => controller.abort();
  }, [key, place, attempt]);

  const retry = useCallback(() => {
    setResult({ key, status: 'loading', data: null });
    setAttempt((value) => value + 1);
  }, [key]);

  if (!key) return { status: 'idle', data: null, retry };
  const cached = getCachedWeather(key);
  if (cached) return { status: 'ready', data: cached, retry };
  if (result.key !== key) return { status: 'loading', data: null, retry };
  return { ...result, retry };
}