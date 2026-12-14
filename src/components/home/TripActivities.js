import { getTripDayDate, getTripLength } from '../../utils/date';
import TripDaySelector from '../common/TripDaySelector';
import ActivityInput, { NEEDS_TIME_MESSAGE, withPendingActivity } from './ActivityInput';
import FormField from './FormField';

// Keep each day's list, unfinished text and start time together when switching days.
const emptyDay = { items: [], text: '', time: null };

export function collectActivities(days, startDate, endDate) {
  const activities = [];
  for (const [number, draft] of Object.entries(days)) {
    const { items, text, time } = draft;
    if (!items.length && !text.trim()) continue;
    const day = Number(number);
    const date = getTripDayDate(startDate, day);
    if (!date || date > endDate) {
      return {
        error: `Day ${day} has activities. Extend the trip to include Day ${day} so you can keep or remove them.`,
      };
    }
    if (text.trim() && !time) return { day, error: `Day ${day}: ${NEEDS_TIME_MESSAGE}` };
    for (const item of withPendingActivity(items, text, time)) {
      activities.push({ ...item, date });
    }
  }
  return { activities };
}

export default function TripActivities({
  startDate,
  endDate,
  days,
  setDays,
  day,
  onSelect,
  error,
  onError,
}) {
  const draft = days[day] ?? emptyDay;
  const update = (changes) => {
    setDays((current) => ({
      ...current,
      [day]: { ...(current[day] ?? emptyDay), ...changes },
    }));
    onError(null);
  };

  return (
    <>
      <FormField label="Activity day">
        <TripDaySelector
          startDate={startDate}
          endDate={endDate}
          value={getTripDayDate(startDate, day)}
          onChange={(date) => {
            onSelect(getTripLength(startDate, date));
            onError(null);
          }}
        />
      </FormField>
      <FormField
        label="Activities"
        error={error}
        hint={`Each activity has its own start time. Added to Day ${day}.`}
      >
        <ActivityInput
          items={draft.items}
          onChange={(items) => update({ items })}
          text={draft.text}
          onChangeText={(text) => update({ text })}
          time={draft.time}
          onChangeTime={(time) => update({ time })}
          onMissingTime={() => onError(NEEDS_TIME_MESSAGE)}
          hasTimeError={!!error && !!draft.text.trim() && !draft.time}
          accessibilityLabel="Activities"
        />
      </FormField>
    </>
  );
}
