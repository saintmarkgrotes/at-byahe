import { useState } from 'react';
import { getTripDayDate, getTripLength } from '../../utils/date';
import TripDaySelector from '../common/TripDaySelector';
import ActivityInput, { NEEDS_TIME_MESSAGE, withPendingActivity } from './ActivityInput';
import FormField from './FormField';

const emptyDraft = { items: [], text: '', time: null };

export function useTripActivities(startDate, endDate) {
  const [selectedDay, setSelectedDay] = useState(1);
  const [drafts, setDrafts] = useState({});
  const [errors, setErrors] = useState({});
  const selectedDate = getTripDayDate(startDate, selectedDay);
  const day = selectedDate && selectedDate <= endDate ? selectedDay : 1;

  const updateDraft = (changes) => {
    setDrafts((current) => ({
      ...current,
      [day]: { ...(current[day] ?? emptyDraft), ...changes },
    }));
    setErrors({});
  };
  const selectDay = (date) => {
    setSelectedDay(getTripLength(startDate, date));
    setErrors({});
  };
  const reset = () => {
    setSelectedDay(1);
    setDrafts({});
    setErrors({});
  };

  const prepareActivities = () => {
    const activities = [];
    // Keep drafts by day number so changing the trip start keeps Day 1 on Day 1.
    for (const [dayNumber, draft] of Object.entries(drafts)) {
      if (!draft.items.length && !draft.text.trim()) continue;
      const date = getTripDayDate(startDate, Number(dayNumber));
      if (!date || date > endDate) {
        setErrors({ day: `Day ${dayNumber} has activities. Extend the trip to edit them.` });
        return null;
      }
      // Text typed but not added yet still needs its own start time.
      if (draft.text.trim() && !draft.time) {
        setSelectedDay(Number(dayNumber));
        setErrors({ time: NEEDS_TIME_MESSAGE });
        return null;
      }
      const items = withPendingActivity(draft.items, draft.text, draft.time);
      activities.push(...items.map((item) => ({ ...item, date })));
    }
    setErrors({});
    return activities;
  };

  return {
    date: getTripDayDate(startDate, day),
    draft: drafts[day] ?? emptyDraft,
    errors,
    selectDay,
    updateDraft,
    showTimeError: () => setErrors({ time: NEEDS_TIME_MESSAGE }),
    prepareActivities,
    reset,
  };
}

// The selector shows one day's list and unfinished activity at a time.
export default function TripActivityFields({ startDate, endDate, activities }) {
  const { date, draft, errors, selectDay, updateDraft, showTimeError } = activities;
  return (
    <>
      <FormField label="Activity day" error={errors.day}>
        <TripDaySelector startDate={startDate} endDate={endDate} value={date} onChange={selectDay} />
      </FormField>

      <FormField
        label="Activities"
        error={errors.time}
        hint="Each activity has its own start time. Added to the selected day."
      >
        <ActivityInput
          items={draft.items}
          onChange={(items) => updateDraft({ items })}
          text={draft.text}
          onChangeText={(text) => updateDraft({ text })}
          time={draft.time}
          onChangeTime={(time) => updateDraft({ time })}
          onMissingTime={showTimeError}
          hasTimeError={!!errors.time}
          accessibilityLabel="Activities"
        />
      </FormField>
    </>
  );
}
