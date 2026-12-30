import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MEDITATIONS_2027,
  getMeditationsByMonth,
  getMeditationsBySection,
} from '../data/meditations2027';
import {
  calculateLongestStreak,
  filterMeditations,
  getMonthLeadingEmptyDays,
  getToday2027Key,
} from './dateUtils';
import { buildDailyReminderICS, shouldTriggerMorningNotification } from './notifications';

test('2027 plan has exactly 365 unique consecutive days from Jan 1 to Dec 31', () => {
  assert.equal(MEDITATIONS_2027.length, 365);
  assert.equal(MEDITATIONS_2027[0].date, '2027-01-01');
  assert.equal(MEDITATIONS_2027[364].date, '2027-12-31');

  const uniqueDates = new Set(MEDITATIONS_2027.map((m) => m.date));
  assert.equal(uniqueDates.size, 365);

  for (const item of MEDITATIONS_2027) {
    assert.ok(item.title.length > 0, `Empty title on ${item.date}`);
    assert.ok(item.reference.length > 0, `Empty reference on ${item.date}`);
    assert.ok(item.verse.length > 10, `Short/empty verse on ${item.date}`);
    assert.equal(item.reflection, '', `Expected empty default reflection on ${item.date}`);
    assert.ok(item.prayer.length > 10, `Short/empty prayer on ${item.date}`);
  }
});

test('Jan 1–Apr 30 (120 days) covers every single Psalm from 32 to 150 with zero gaps', () => {
  const janApr = getMeditationsBySection('psaumes_32_150');
  assert.equal(janApr.length, 120);
  assert.equal(janApr[0].date, '2027-01-01');
  assert.equal(janApr[janApr.length - 1].date, '2027-04-30');

  const coveredSet = new Set<number>();
  for (const entry of janApr) {
    assert.ok(entry.psalmRange && entry.psalmRange.length >= 1);
    for (const p of entry.psalmRange) {
      coveredSet.add(p);
    }
  }

  const expected = Array.from({ length: 150 - 32 + 1 }, (_, i) => 32 + i);
  assert.deepEqual(Array.from(coveredSet).sort((a, b) => a - b), expected);
});

test('May through September are 153 days exclusively from Paul epistles', () => {
  const epistles = getMeditationsBySection('epitres_paul');
  assert.equal(epistles.length, 153);
  assert.equal(epistles[0].date, '2027-05-01');
  assert.equal(epistles[epistles.length - 1].date, '2027-09-30');
});

test('October 1–31 covers Proverbs chapters 1 through 31, one verse per day', () => {
  const october = getMeditationsByMonth(10);
  assert.equal(october.length, 31);
  october.forEach((entry, idx) => {
    assert.equal(entry.section, 'proverbes');
    assert.equal(entry.book, 'Proverbes');
    assert.ok(
      entry.reference.startsWith(`Proverbes ${idx + 1}:`),
      `Expected chapter ${idx + 1}, got ${entry.reference}`,
    );
  });
});

test('November and December are 61 days covering Jesus ministry, miracles, and birth', () => {
  const nt = getMeditationsBySection('nouveau_testament');
  assert.equal(nt.length, 61);
  assert.equal(nt[0].date, '2027-11-01');
  assert.equal(nt[nt.length - 1].date, '2027-12-31');
  const dec25 = nt.find((e) => e.date === '2027-12-25');
  assert.ok(dec25 && dec25.reference.includes('Jean 1:14'));
});

test('Streak calculation handles consecutive days, duplicates, and gaps', () => {
  assert.equal(calculateLongestStreak([]), 0);
  assert.equal(calculateLongestStreak(['2027-04-01']), 1);
  assert.equal(
    calculateLongestStreak([
      '2027-04-01',
      '2027-04-02',
      '2027-04-02',
      '2027-04-03',
      '2027-04-06',
      '2027-04-07',
    ]),
    3,
  );
});

test('Filter finds entries accurately by search term, section, and saved state', () => {
  const res = filterMeditations(MEDITATIONS_2027, { query: 'Psaume 91' });
  assert.ok(res.some((r) => r.reference.startsWith('Psaume 91')));

  const savedSet = new Set(['2027-04-01', '2027-10-03']);
  const saved = filterMeditations(MEDITATIONS_2027, {
    onlySaved: true,
    savedDates: savedSet,
  });
  assert.equal(saved.length, 2);
});

test('Calendar weekday offset matches 2027 (Jan 1 2027 is Friday => offset 4)', () => {
  assert.equal(getMonthLeadingEmptyDays(1, 2027), 4);
  assert.equal(getToday2027Key(new Date('2028-02-29T12:00:00Z')), '2027-02-28');
});

test('Daily reminder ICS and 07:00 trigger logic work properly', () => {
  const ics = buildDailyReminderICS('07:00', 'https://meditons.local');
  assert.ok(ics.includes('BEGIN:VCALENDAR'));
  assert.ok(ics.includes('DTSTART:20270101T070000'));
  assert.ok(ics.includes('RRULE:FREQ=DAILY;COUNT=365'));
  assert.ok(ics.includes('ACTION:DISPLAY'));

  const at7 = new Date(2027, 3, 1, 7, 0, 0);
  const at659 = new Date(2027, 3, 1, 6, 59, 0);
  assert.equal(shouldTriggerMorningNotification(at7, '07:00', null, '2027-04-01'), true);
  assert.equal(shouldTriggerMorningNotification(at7, '07:00', '2027-04-01', '2027-04-01'), false);
  assert.equal(shouldTriggerMorningNotification(at659, '07:00', null, '2027-04-01'), false);
});
