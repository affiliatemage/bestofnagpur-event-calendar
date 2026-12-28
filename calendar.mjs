// Standalone adaptation of the calendar and event-time helpers from BestOfNagpur.
// India uses a fixed UTC+05:30 offset for contemporary dates.
const day = 86_400_000;
const ist = 330 * 60_000;
const midnight = date => Date.parse(date + 'T00:00:00+05:30');

function realDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const stamp = Date.parse(value);
  return Number.isFinite(stamp) && new Date(stamp).toISOString().slice(0, 10) === value;
}

function instant(value) {
  if (typeof value !== 'string' || !realDate(value.slice(0, 10))) return false;
  return /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/.test(value)
    && Number.isFinite(Date.parse(value));
}

export function validEventSchedule(event) {
  if (!event || typeof event !== 'object') return false;
  const { start, end, dateOnly } = event;
  if (dateOnly === true) {
    return realDate(start) && (end == null || (realDate(end) && end >= start));
  }
  if (dateOnly !== undefined && dateOnly !== false) return false;
  return instant(start) && (end == null || (instant(end) && Date.parse(end) > Date.parse(start)));
}

export function istDate(now = Date.now()) {
  const time = new Date(now).getTime();
  if (!Number.isFinite(time)) throw new RangeError('Invalid instant');
  return new Date(time + ist).toISOString().slice(0, 10);
}

export function shiftDate(date, offset) {
  if (!realDate(date) || !Number.isInteger(offset)) throw new RangeError('Expected a date and whole days');
  return new Date(Date.parse(date) + offset * day).toISOString().slice(0, 10);
}

// Return a Monday-first grid, with null for cells outside the month.
export function monthDays(month) {
  const first = month + '-01';
  if (!realDate(first)) throw new RangeError('Expected YYYY-MM');
  const leading = (new Date(first).getUTCDay() + 6) % 7;
  const cells = Array(leading).fill(null);
  for (let date = first; date.startsWith(month + '-'); date = shiftDate(date, 1)) {
    cells.push(date);
  }
  while (cells.length % 7) cells.push(null);
  return cells;
}

export function eventBounds(event) {
  if (!validEventSchedule(event)) return null;
  if (event.dateOnly) {
    // Include the last advertised day without inventing a meeting time.
    return { start: midnight(event.start), end: midnight(event.end ?? event.start) + day };
  }
  const start = Date.parse(event.start);
  const end = event.end == null
    ? (Math.floor((start + ist) / day) + 1) * day - ist
    : Date.parse(event.end);
  return { start, end };
}

export function eventStatus(event, now = Date.now()) {
  const bounds = eventBounds(event);
  if (!bounds) return 'Invalid schedule';
  const time = new Date(now).getTime();
  if (!Number.isFinite(time)) throw new RangeError('Invalid instant');
  if (time >= bounds.end) return 'Past event';
  if (time < bounds.start) return 'Upcoming';
  if (event.dateOnly) return 'Scheduled';
  return event.end == null ? 'Started' : 'In progress';
}

export function windowEvents(events, from, to) {
  if (!realDate(from) || !realDate(to) || from > to) throw new RangeError('Invalid date range');
  const start = midnight(from);
  const end = midnight(to) + day;
  return events.map(event => ({ event, bounds: eventBounds(event) }))
    .filter(({ bounds }) => bounds && bounds.start < end && bounds.end > start)
    .sort((a, b) => a.bounds.start - b.bounds.start)
    .map(({ event }) => event);
}

export const dayEvents = (events, date) => windowEvents(events, date, date);
