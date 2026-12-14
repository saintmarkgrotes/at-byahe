import { StyleSheet } from 'react-native';
import { Card, EmptyState } from '../common';
import TripDaySelector from '../common/TripDaySelector';
import { rem } from '../../constants/typography';
import { useTrips } from '../../context/TripsContext';
import { confirmDelete } from '../../utils/confirm';
import { formatFullDate, getDayLabel } from '../../utils/date';
import DayHeader from './DayHeader';
import ItineraryCard from './ItineraryCard';

// The picker includes empty days. All days shows only dates with plans.
export default function ItineraryDays({
  trip,
  entries,
  dates,
  doneDates,
  selectedDate,
  onSelectDate,
  onEdit,
}) {
  const { toggleActivity, toggleDayDone, deleteEntry } = useTrips();
  const visibleDates = selectedDate ? dates.filter((date) => date === selectedDate) : dates;

  return (
    <>
      <TripDaySelector
        includeAll
        startDate={trip.startDate}
        endDate={trip.endDate}
        value={selectedDate}
        onChange={onSelectDate}
      />
      {visibleDates.length === 0 ? (
        <EmptyState
          style={styles.empty}
          title={
            selectedDate
              ? `No plans for ${getDayLabel(trip.startDate, selectedDate)}`
              : 'No plans yet'
          }
          message={
            selectedDate
              ? 'Tap + Add Plan to plan this day.'
              : 'Add a plan for any day of your trip.'
          }
        />
      ) : (
        visibleDates.map((date) => {
          const dayEntries = entries.filter((e) => e.date === date);
          return (
            <Card key={date} style={styles.day}>
              <DayHeader
                dayLabel={getDayLabel(trip.startDate, date)}
                dateLabel={formatFullDate(date)}
                done={doneDates.includes(date)}
                onToggleDone={() => toggleDayDone(trip.id, date)}
              />
              <ItineraryCard
                entries={dayEntries}
                onToggleActivity={toggleActivity}
                onEdit={() => onEdit(dayEntries)}
                onDelete={() =>
                  confirmDelete(
                    'Delete this day?',
                    `Remove ${dayEntries.length === 1 ? 'the plan' : `all ${dayEntries.length} plans`} on ${formatFullDate(date)}?`,
                    () => dayEntries.forEach((e) => deleteEntry(e.id))
                  )
                }
              />
            </Card>
          );
        })
      )}
    </>
  );
}

const styles = StyleSheet.create({
  day: {
    marginTop: rem(1.5),
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
  },
  empty: { marginTop: rem(1.25) },
});
