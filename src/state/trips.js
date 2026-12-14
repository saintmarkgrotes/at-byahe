import { parseTimeLabel } from '../utils/date.js';
import {
  inTrip, requireValue, text, titles, validateEntry, validateSnapshot, validateTrip,
} from './tripValidation.js';
export { validateEntry, validateTrip };

export const DEFAULT_CATEGORY = 'Essentials';
export const emptyState = () => ({
  trips: [],
  packingLists: [],
  itinerary: [],
  doneDatesByTrip: {},
  selectedTripId: null,
  profile: { firstName: '' },
});
export const uniqueId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
export const tripStatus = (trip, today) =>
  trip.endDate < today ? 'completed' : trip.startDate > today ? 'planned' : 'ongoing';
export const selectedTripOf = (state) =>
  state.trips.find((t) => t.id === state.selectedTripId) ?? state.trips[0] ?? null;
export const timeMinutes = (label) => {
  const d = parseTimeLabel(label);
  return d ? d.getHours() * 60 + d.getMinutes() : 0;
};
export const sortEntries = (entries) =>
  [...entries].sort(
    (a, b) => a.date.localeCompare(b.date) || timeMinutes(a.time) - timeMinutes(b.time)
  );
const activitiesFor = (values, id, old = []) =>
  titles(values).map((title, i) => {
    const existing = old.find((a) => a.title.toLowerCase() === title.toLowerCase());
    return existing ? { ...existing, title } : { id: `${id}-a${i}`, title, done: false };
  });
function cleanDoneDates(state) {
  return {
    ...state,
    doneDatesByTrip: Object.fromEntries(
      state.trips.map((trip) => [
        trip.id,
        (state.doneDatesByTrip[trip.id] ?? []).filter((date) =>
          state.itinerary.some((e) => e.tripId === trip.id && e.date === date)
        ),
      ])
    ),
  };
}
export function changeState(state, action) {
  const { type, id, form } = action;
  switch (type) {
    case 'select':
      return state.trips.some((t) => t.id === id) ? { ...state, selectedTripId: id } : state;
    case 'addTrip': {
      validateTrip(form);
      const trip = {
        id,
        destination: form.destination.trim(),
        startDate: form.startDate,
        endDate: form.endDate,
        notes: '',
        image: null,
      };
      let next = {
        ...state,
        trips: [...state.trips, trip].sort((a, b) => a.startDate.localeCompare(b.startDate)),
        selectedTripId: id,
      };
      const packing = titles(form.packingItems);
      if (packing.length)
        next.packingLists = [
          ...next.packingLists,
          {
            id: `${id}-packing`,
            tripId: id,
            items: packing.map((title, i) => ({
              id: `${id}-p${i}`,
              title,
              packed: false,
              category: DEFAULT_CATEGORY,
            })),
          },
        ];
      // Activities share a plan only when both the day and start time match.
      const plans = new Map();
      for (const activity of form.activities ?? []) {
        if (!text(activity?.title)) continue;
        const date = activity.date ?? form.activityDate ?? form.startDate;
        const { time, title } = activity;
        const key = `${date} ${time}`;
        if (!plans.has(key)) plans.set(key, { date, time, location: form.location, activities: [] });
        plans.get(key).activities.push(title);
      }
      [...plans.values()].forEach((plan, i) => {
        next = changeState(next, {
          type: 'addEntry',
          id: i === 0 ? `${id}-first` : `${id}-plan${i}`,
          tripId: id,
          form: plan,
        });
      });
      return next;
    }
    case 'updateTrip': {
      validateTrip(form);
      const trip = state.trips.find((t) => t.id === id);
      requireValue(trip, 'This trip no longer exists.');
      const outside = state.itinerary.find((e) => e.tripId === id && !inTrip(e.date, form));
      requireValue(
        !outside,
        `A plan on ${outside?.date} falls outside these dates. Move or delete that plan first.`
      );
      return {
        ...state,
        trips: state.trips
          .map((t) =>
            t.id === id
              ? {
                  ...t,
                  destination: form.destination.trim(),
                  startDate: form.startDate,
                  endDate: form.endDate,
                }
              : t
          )
          .sort((a, b) => a.startDate.localeCompare(b.startDate)),
      };
    }
    case 'deleteTrip': {
      const trips = state.trips.filter((t) => t.id !== id);
      return cleanDoneDates({
        ...state,
        trips,
        selectedTripId: state.selectedTripId === id ? (trips[0]?.id ?? null) : state.selectedTripId,
        packingLists: state.packingLists.filter((l) => l.tripId !== id),
        itinerary: state.itinerary.filter((e) => e.tripId !== id),
      });
    }
    case 'addEntry':
    case 'updateEntry': {
      const old = state.itinerary.find((e) => e.id === id);
      const tripId = type === 'addEntry' ? action.tripId : old?.tripId;
      const trip = state.trips.find((t) => t.id === tripId);
      validateEntry(form, trip);
      const entry = {
        id,
        tripId,
        date: form.date,
        time: form.time,
        location: form.location?.trim() || trip.destination,
        activities: activitiesFor(form.activities, action.activitySeed ?? id, old?.activities),
      };
      const itinerary =
        type === 'addEntry'
          ? [...state.itinerary, entry]
          : state.itinerary.map((e) => (e.id === id ? entry : e));
      // A changed plan needs a fresh review before the day is marked complete again.
      const dates = state.doneDatesByTrip[tripId] ?? [];
      return cleanDoneDates({
        ...state,
        itinerary: sortEntries(itinerary),
        doneDatesByTrip: {
          ...state.doneDatesByTrip,
          [tripId]: dates.filter((d) => d !== entry.date && d !== old?.date),
        },
      });
    }
    case 'deleteEntry':
      return cleanDoneDates({ ...state, itinerary: state.itinerary.filter((e) => e.id !== id) });
    case 'toggleActivity': {
      const target = state.itinerary.find((e) => e.id === id);
      if (!target) return state;
      const itinerary = state.itinerary.map((e) =>
        e.id === id
          ? {
              ...e,
              activities: e.activities.map((a) =>
                a.id === action.activityId ? { ...a, done: !a.done } : a
              ),
            }
          : e
      );
      // The day is done once every activity on it is checked, and reopens if one is unchecked.
      const sameDay = itinerary.filter((e) => e.tripId === target.tripId && e.date === target.date);
      const allDone = sameDay.every((e) => e.activities.every((a) => a.done));
      const dates = (state.doneDatesByTrip[target.tripId] ?? []).filter((d) => d !== target.date);
      return {
        ...state,
        itinerary,
        doneDatesByTrip: {
          ...state.doneDatesByTrip,
          [target.tripId]: allDone ? [...dates, target.date] : dates,
        },
      };
    }
    case 'toggleDay': {
      if (!state.itinerary.some((e) => e.tripId === id && e.date === action.date)) return state;
      const dates = state.doneDatesByTrip[id] ?? [];
      return {
        ...state,
        doneDatesByTrip: {
          ...state.doneDatesByTrip,
          [id]: dates.includes(action.date)
            ? dates.filter((d) => d !== action.date)
            : [...dates, action.date],
        },
      };
    }
    case 'addPacking': {
      if (!text(action.title) || !state.trips.some((t) => t.id === action.tripId)) return state;
      const item = {
        id,
        title: action.title.trim(),
        packed: false,
        category: action.category?.trim() || DEFAULT_CATEGORY,
      };
      const list = state.packingLists.find((l) => l.tripId === action.tripId);
      return {
        ...state,
        packingLists: list
          ? state.packingLists.map((l) =>
              l.id === list.id ? { ...l, items: [...l.items, item] } : l
            )
          : [
              ...state.packingLists,
              { id: `${action.tripId}-packing`, tripId: action.tripId, items: [item] },
            ],
      };
    }
    case 'togglePacked':
    case 'deletePacking':
    case 'renamePacking':
      return {
        ...state,
        packingLists: state.packingLists.map((l) =>
          l.id !== id
            ? l
            : {
                ...l,
                items:
                  type === 'deletePacking'
                    ? l.items.filter((i) => i.id !== action.itemId)
                    : l.items.map((i) =>
                        i.id !== action.itemId
                          ? i
                          : type === 'togglePacked'
                            ? { ...i, packed: !i.packed }
                            : { ...i, title: action.title.trim() || i.title }
                      ),
              }
        ),
      };
    case 'notes':
      return {
        ...state,
        trips: state.trips.map((t) => (t.id === id ? { ...t, notes: action.notes } : t)),
      };
    case 'profile':
      return { ...state, profile: { firstName: action.firstName } };
    default:
      return state;
  }
}

// Reject damaged/unknown snapshots instead of silently replacing a user's saved trips.
export function decodeState(raw) {
  if (raw === null) return emptyState();
  const snapshot = JSON.parse(raw);
  const s = validateSnapshot(snapshot);
  return cleanDoneDates({
    ...s,
    trips: [...s.trips].sort((a, b) => a.startDate.localeCompare(b.startDate)),
    itinerary: sortEntries(s.itinerary),
  });
}
export const encodeState = (state) => JSON.stringify({ version: 1, data: state });
