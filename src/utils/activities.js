import { formatTimeLabel } from './date.js';

export const DEFAULT_ACTIVITY_TITLE = 'Untitled activity';
export const DEFAULT_ACTIVITY_TIME = '6:00 AM';

// Include unfinished input when saving, without adding an extra row after Add.
export function withPendingActivity(items, text, time) {
  const title = text.trim();
  if (!title && !time) return items;
  const next = {
    title: title || DEFAULT_ACTIVITY_TITLE,
    time: time ? formatTimeLabel(time) : DEFAULT_ACTIVITY_TIME,
  };
  return items.some(
    (item) => item.title.toLowerCase() === next.title.toLowerCase() && item.time === next.time
  )
    ? items
    : [...items, next];
}
