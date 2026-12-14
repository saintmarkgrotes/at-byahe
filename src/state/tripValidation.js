import { isValidIsoDate, parseTimeLabel } from '../utils/date.js';

export const text = (value) => typeof value === 'string' && value.trim().length > 0;
export const requireValue = (condition, message) => {
  if (!condition) throw new Error(message);
};
export const titles = (values = []) => [
  ...new Map(values.filter(text).map((v) => [v.trim().toLowerCase(), v.trim()])).values(),
];
export const inTrip = (date, trip) =>
  isValidIsoDate(date) && date >= trip.startDate && date <= trip.endDate;
export function validateTrip(form) {
  requireValue(text(form.destination), 'Enter a destination.');
  requireValue(
    isValidIsoDate(form.startDate) && isValidIsoDate(form.endDate),
    'Choose valid trip dates.'
  );
  requireValue(form.startDate <= form.endDate, 'End date must be on or after the start date.');
}
export function validateEntry(form, trip) {
  requireValue(trip && inTrip(form.date, trip), 'Choose a plan date within the trip dates.');
  requireValue(parseTimeLabel(form.time), 'Choose a valid time.');
  requireValue(
    Array.isArray(form.activities) && titles(form.activities).length,
    'Add at least one activity.'
  );
}

// Check the saved trips and their plans before loading them into the app.
export function validateSnapshot(snapshot) {
  requireValue(snapshot.version === 1, 'This saved data uses an unsupported version.');
  const s = snapshot.data;
  requireValue(
    s && Array.isArray(s.trips) && Array.isArray(s.packingLists) && Array.isArray(s.itinerary),
    'Saved trip data is invalid.'
  );
  const ids = new Set();
  const checkId = (id) => {
    requireValue(text(id) && !ids.has(id), 'Saved data has invalid or duplicate IDs.');
    ids.add(id);
  };
  for (const t of s.trips) {
    checkId(t.id);
    validateTrip(t);
    requireValue(typeof t.notes === 'string', 'Saved notes are invalid.');
  }
  for (const e of s.itinerary) {
    checkId(e.id);
    requireValue(
      Array.isArray(e.activities) && typeof e.location === 'string',
      'Saved plan is invalid.'
    );
    validateEntry(
      { ...e, activities: e.activities.map((a) => a.title) },
      s.trips.find((t) => t.id === e.tripId)
    );
    for (const a of e.activities) {
      checkId(a.id);
      requireValue(text(a.title) && typeof a.done === 'boolean', 'Saved activity is invalid.');
    }
  }
  const listTrips = new Set();
  for (const l of s.packingLists) {
    checkId(l.id);
    requireValue(
      s.trips.some((t) => t.id === l.tripId) && !listTrips.has(l.tripId) && Array.isArray(l.items),
      'Saved packing list is invalid.'
    );
    listTrips.add(l.tripId);
    for (const i of l.items) {
      checkId(i.id);
      requireValue(
        text(i.title) && typeof i.packed === 'boolean' && text(i.category),
        'Saved packing item is invalid.'
      );
    }
  }
  requireValue(s.profile && typeof s.profile.firstName === 'string', 'Saved profile is invalid.');
  requireValue(
    s.doneDatesByTrip && typeof s.doneDatesByTrip === 'object' && !Array.isArray(s.doneDatesByTrip),
    'Saved progress is invalid.'
  );
  for (const dates of Object.values(s.doneDatesByTrip))
    requireValue(
      Array.isArray(dates) && dates.every(isValidIsoDate),
      'Saved progress dates are invalid.'
    );
  requireValue(
    s.selectedTripId === null || typeof s.selectedTripId === 'string',
    'Saved selection is invalid.'
  );
  return s;
}
