import { dayEvents, istDate, shiftDate, eventStatus } from './calendar.mjs';

const today = istDate();
const tomorrow = shiftDate(today, 1);
const events = [
  { title: 'Courtyard book exchange', dateOnly: true, start: today, end: tomorrow },
  { title: 'Community garden walk', start: today + 'T07:30+05:30' },
  { title: 'Night sky club', start: today + 'T23:00+05:30', end: tomorrow + 'T01:00+05:30' }
];

for (const day of [today, tomorrow]) {
  console.log('\n' + day + ' · India Standard Time');
  for (const event of dayEvents(events, day)) {
    console.log('  ' + event.title + ' · ' + eventStatus(event));
  }
}
