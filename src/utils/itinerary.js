import { isValidIsoDate } from './date.js';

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
