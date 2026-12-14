// Open-Meteo is free and needs no API key. Override the endpoints at build time if you self-host.
const GEOCODE_URL =
  process.env.EXPO_PUBLIC_GEOCODE_URL || 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = process.env.EXPO_PUBLIC_FORECAST_URL || 'https://api.open-meteo.com/v1/forecast';

export const WEATHER_CACHE_MS = 30 * 60 * 1000;

const cache = new Map();
export const weatherKey = (destination) => (destination ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
export const getCachedWeather = (destination, now = Date.now()) => {
  const hit = cache.get(weatherKey(destination));
  return hit && now - hit.at < WEATHER_CACHE_MS ? hit.data : null;
};
export const clearWeatherCache = () => cache.clear();

/** WMO weather code -> short label + icon key (the card maps the key to an icon). */
export function describeWeather(code, isDay = true) {
  if (code === 0) return { label: 'Clear', icon: isDay ? 'sun' : 'moon' };
  if (code === 1) return { label: 'Mostly clear', icon: isDay ? 'sun' : 'moon' };
  if (code === 2) return { label: 'Partly cloudy', icon: isDay ? 'cloud-sun' : 'cloud-moon' };
  if (code === 3) return { label: 'Overcast', icon: 'cloud' };
  if (code === 45 || code === 48) return { label: 'Foggy', icon: 'fog' };
  if (code >= 51 && code <= 57) return { label: 'Drizzle', icon: 'drizzle' };
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82))
    return { label: code >= 80 ? 'Rain showers' : 'Rain', icon: 'rain' };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86)
    return { label: 'Snow', icon: 'snow' };
  if (code >= 95 && code <= 99) return { label: 'Thunderstorm', icon: 'storm' };
  return { label: 'Unknown', icon: 'cloud' };
}

export const formatTemperature = (value) => `${Math.round(value)}°`;

async function getJson(url, { signal, fetchImpl }) {
  const response = await fetchImpl(url, { signal });
  if (!response.ok) throw new Error(`Weather service error (${response.status}).`);
  return response.json();
}

/** "Baguio, Philippines" -> tries the full text first, then just "Baguio". */
const searchTerms = (destination) => {
  const full = destination.trim().replace(/\s+/g, ' ');
  const first = full.split(',')[0].trim();
  return [...new Set([full, first].filter(Boolean))];
};

export async function geocodeDestination(destination, options) {
  for (const term of searchTerms(destination ?? '')) {
    const url = `${GEOCODE_URL}?name=${encodeURIComponent(term)}&count=1&language=en&format=json`;
    const place = (await getJson(url, options)).results?.[0];
    if (place && Number.isFinite(place.latitude) && Number.isFinite(place.longitude))
      return { name: place.name, country: place.country, lat: place.latitude, lon: place.longitude };
  }
  const error = new Error('Could not find this destination.');
  error.code = 'not-found';
  throw error;
}

export function forecastUrl({ lat, lon }) {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: 'temperature_2m,weather_code,is_day',
    daily: 'temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    timezone: 'auto',
    forecast_days: '1',
  });
  return `${FORECAST_URL}?${params}`;
}

export function parseForecast(json, place) {
  const current = json?.current;
  const daily = json?.daily;
  if (!current || !Number.isFinite(current.temperature_2m))
    throw new Error('The weather service returned incomplete data.');
  const { label, icon } = describeWeather(current.weather_code, current.is_day !== 0);
  const first = (list) => (Array.isArray(list) && Number.isFinite(list[0]) ? list[0] : null);
  return {
    place: place?.name ?? '',
    temperature: current.temperature_2m,
    label,
    icon,
    high: first(daily?.temperature_2m_max),
    low: first(daily?.temperature_2m_min),
    rainChance: first(daily?.precipitation_probability_max),
  };
}

/** Looks up the destination, then its current conditions. Results are cached for 30 minutes. */
export async function fetchWeather(destination, { signal, fetchImpl = fetch, now = Date.now() } = {}) {
  const cached = getCachedWeather(destination, now);
  if (cached) return cached;
  const options = { signal, fetchImpl };
  const place = await geocodeDestination(destination, options);
  const data = parseForecast(await getJson(forecastUrl(place), options), place);
  cache.set(weatherKey(destination), { at: now, data });
  return data;
}

const coordKey = ({ lat, lon }) => `geo:${lat.toFixed(2)},${lon.toFixed(2)}`;
export { coordKey };

/** Current conditions for coordinates ({ lat, lon, name }). Cached for 30 minutes. */
export async function fetchWeatherAt(place, { signal, fetchImpl = fetch, now = Date.now() } = {}) {
  const key = coordKey(place);
  const cached = getCachedWeather(key, now);
  if (cached) return cached;
  const data = parseForecast(await getJson(forecastUrl(place), { signal, fetchImpl }), place);
  cache.set(key, { at: now, data });
  return data;
}