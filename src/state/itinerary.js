import { parseTimeLabel } from '../utils/date.js';

export const timeMinutes = (label) => {
  const d = parseTimeLabel(label);
  return d ? d.getHours() * 60 + d.getMinutes() : 0;
};
export const sortEntries = (entries) =>
  [...entries].sort(
    (a, b) => a.date.localeCompare(b.date) || timeMinutes(a.time) - timeMinutes(b.time)
  );

export function cleanDoneDates(state) {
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

// Activities on the same date and start time share one itinerary plan.
export function tripActivityPlans(form) {
  const plans = new Map();
  for (const activity of form.activities ?? []) {
    if (typeof activity?.title !== 'string' || !activity.title.trim()) continue;
    const date = activity.date ?? form.activityDate ?? form.startDate;
    const { time, title } = activity;
    const key = JSON.stringify([date, time]);
    const plan = plans.get(key) ?? { date, time, location: form.location, activities: [] };
    plan.activities.push(title);
    plans.set(key, plan);
  }
  return [...plans.values()];
}

export function toggleActivity(state, { id, activityId }) {
  const target = state.itinerary.find((e) => e.id === id);
  if (!target) return state;
  const itinerary = state.itinerary.map((e) =>
    e.id === id
      ? {
          ...e,
          activities: e.activities.map((a) =>
            a.id === activityId ? { ...a, done: !a.done } : a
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

export function toggleDay(state, { id, date }) {
  if (!state.itinerary.some((e) => e.tripId === id && e.date === date)) return state;
  const dates = state.doneDatesByTrip[id] ?? [];
  return {
    ...state,
    doneDatesByTrip: {
      ...state.doneDatesByTrip,
      [id]: dates.includes(date)
        ? dates.filter((d) => d !== date)
        : [...dates, date],
    },
  };
}
