# BestOfNagpur Event Calendar

Which listings belong under **Today** when a night walk crosses midnight, a book fair runs for two days, and a volunteer group has announced a date without a time?

This small JavaScript module adapts the calendar and schedule logic from BestOfNagpur, a city directory in India. It gives a community site the same answer whether the visitor's device is in Nagpur, London or New York. It runs in a browser or Node.js without a package install.

This repository contains the standalone calendar component and fictional examples. The full directory, actual listings, accounts, assets and deployment configuration stay separate.

## Try it

With Node.js 20 or newer, run `npm test` and `npm run demo`. To use the calendar in another project, copy `calendar.mjs` and `LICENSE` together.

```js
import { dayEvents } from './calendar.mjs';

const programme = [
  { title: 'Book exchange', dateOnly: true, start: '2028-02-28', end: '2028-02-29' },
  { title: 'Stargazing', start: '2028-02-29T23:30+05:30', end: '2028-03-01T01:00+05:30' }
];

console.log(dayEvents(programme, '2028-03-01').map(e => e.title));
// ['Stargazing']
```

## Schedule rules

| Input | Calendar behaviour |
| --- | --- |
| `dateOnly: true` | Use YYYY-MM-DD for each date. Include the last day. Display “Scheduled” without inventing a time. |
| Timed | Supply an ISO timestamp with an explicit offset or Z. Exclude the exact end instant. |
| Missing end | Keep the event on its start day through local midnight. A timed event shows “Started” once it begins. |
| Invalid record | `validEventSchedule` returns false. Lists skip the record and `eventBounds` returns null. |

All calendar dates use contemporary India Standard Time (UTC+05:30). This fixed offset is unsuitable for daylight-saving regions or historical time conversion.

## API

- `istDate(now)`, `shiftDate(date, days)` and `monthDays('2028-02')` produce local dates and a Monday-first grid padded with nulls.
- `dayEvents(events, date)` and `windowEvents(events, from, to)` return matching records in start order. The date range includes both endpoints. Invalid ranges throw a RangeError.
- `eventBounds(event)` returns start and end in milliseconds. `eventStatus(event, now)` describes the event at a given instant. Pass a timestamp with an offset, a Date or epoch milliseconds for now.

## Contributing

For a calendar bug, include a fictional event, a clock time with an offset and the expected days. Add a regression test and run the suite in two time zones, for example `TZ=UTC npm test` and `TZ=Asia/Kolkata npm test`. Keep personal details out of examples.

## License

[MIT](LICENSE) covers the code and examples in this repository. The BestOfNagpur name, logo and website content remain separate.
