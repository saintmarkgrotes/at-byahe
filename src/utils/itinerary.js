import { isValidIsoDate } from './date.js';
import { DEFAULT_ACTIVITY_TIME, DEFAULT_ACTIVITY_TITLE } from './activities.js';

// An empty day gets an editable draft; viewing it does not write to storage.
export function getDayEntries(trip, entries, date) {
  const saved = entries.filter((entry) => entry.tripId === trip.id && entry.date === date);
  if (saved.length) return saved;
  return [{
    id: null,
    tripId: trip.id,
    date,
    time: DEFAULT_ACTIVITY_TIME,
    location: trip.destination,
    activities: [{ id: null, title: DEFAULT_ACTIVITY_TITLE, done: false }],
  }];
}

export function getActiveItineraryDate(trip, entries, selectedDate, today) {
  const withinTrip = (date) =>
    isValidIsoDate(date) && date >= trip.startDate && date <= trip.endDate;
  if (withinTrip(selectedDate)) return selectedDate;

  const plannedDates = entries
    .filter((entry) => entry.tripId === trip.id && withinTrip(entry.date))
    .map((entry) => entry.date)
    .sort();
  if (plannedDates.includes(today)) return today;
  return plannedDates[0] ?? (withinTrip(today) ? today : trip.startDate);
}
