import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dayEvents, eventBounds, eventStatus, istDate, monthDays, shiftDate, validEventSchedule, windowEvents } from './calendar.mjs';

const fair = { dateOnly: true, start: '2028-02-28', end: '2028-02-29' };
const club = { start: '2028-02-29T23:30+05:30', end: '2028-03-01T01:00+05:30' };

test('IST rolls over at 18:30 UTC, including on leap day', () => {
  assert.equal(istDate('2028-02-29T18:29:59Z'), '2028-02-29');
  assert.equal(istDate('2028-02-29T18:30Z'), '2028-03-01');
  assert.equal(shiftDate('2028-03-01', -1), '2028-02-29');
});

test('a date-only end is inclusive and does not announce a start time', () => {
  assert.equal(eventStatus(fair, '2028-02-27T18:29Z'), 'Upcoming');
  assert.equal(eventStatus(fair, '2028-02-29T18:29Z'), 'Scheduled');
  assert.equal(eventStatus(fair, '2028-02-29T18:30Z'), 'Past event');
});

test('overnight events appear on both days but once in a range', () => {
  const input = Object.freeze([club, fair]);
  assert.deepEqual(dayEvents(input, '2028-02-29'), [fair, club]);
  assert.deepEqual(dayEvents(input, '2028-03-01'), [club]);
  assert.deepEqual(windowEvents(input, '2028-02-28', '2028-03-02'), [fair, club]);
  assert.equal(eventStatus(club, club.start), 'In progress');
  assert.equal(eventStatus(club, club.end), 'Past event');
});

test('an event ending at midnight does not spill into the next day', () => {
  assert.deepEqual(dayEvents([{ ...club, end: '2028-02-29T18:30Z' }], '2028-03-01'), []);
});

test('an unknown end expires at local midnight without promising an ongoing event', () => {
  const meet = { start: '2028-02-29T14:00Z' };
  assert.equal(eventBounds(meet).end, Date.parse('2028-02-29T18:30Z'));
  assert.equal(eventStatus(meet, '2028-02-29T15:00Z'), 'Started');
});

test('rejects impossible, ambiguous, reversed and zero-length times', () => {
  for (const bad of [null, {}, { start: '2028-02-29T10:00' }, { start: '2027-02-29T12:00Z' },
    { ...fair, end: '2028-02-27' }, { ...club, end: club.start }, { ...fair, end: '2028-02-30' }]) {
    assert.equal(validEventSchedule(bad), false);
    assert.equal(eventBounds(bad), null);
  }
  assert.throws(() => windowEvents([], '2028-03-01', '2028-02-29'), RangeError);
});

test('grid starts on Monday and has complete weeks', () => {
  const grid = monthDays('2028-02');
  assert.deepEqual(grid.slice(0, 2), [null, '2028-02-01']);
  assert.equal(grid.length % 7, 0);
  assert.equal(grid.filter(Boolean).length, 29);
  assert.throws(() => monthDays('2028-13'), RangeError);
});
