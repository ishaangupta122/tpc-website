import { parseDate, toDisplayDate, toIsoDate } from './dates';
import { yearsSince } from '../features/faculty/faculty.service';

describe('date util', () => {
  it('reads the date picker format and the display format as the same day', () => {
    const iso = parseDate('2026-10-15');
    expect(iso?.toISOString()).toBe('2026-10-15T00:00:00.000Z');
    expect(parseDate('15 Oct 2026')).toEqual(iso);
    expect(parseDate('15 oct 2026')).toEqual(iso);
  });

  it('rejects impossible or unknown dates', () => {
    expect(parseDate('2026-02-31')).toBeNull();
    expect(parseDate('31 Feb 2026')).toBeNull();
    expect(parseDate('2026-13-01')).toBeNull();
    expect(parseDate('yesterday')).toBeNull();
    expect(parseDate('')).toBeNull();
    expect(parseDate(undefined)).toBeNull();
  });

  it('formats stored dates (and old text dates) for the website and admin', () => {
    const stored = new Date(Date.UTC(2026, 9, 5));
    expect(toDisplayDate(stored)).toBe('5 Oct 2026');
    expect(toIsoDate(stored)).toBe('2026-10-05');
    expect(toDisplayDate('5 Oct 2026')).toBe('5 Oct 2026');
    expect(toIsoDate('5 Oct 2026')).toBe('2026-10-05');
    expect(toDisplayDate(null)).toBe('');
  });
});

describe('faculty experience', () => {
  const now = new Date(Date.UTC(2026, 9, 15));
  it('counts whole years completed', () => {
    expect(yearsSince(parseDate('2016-10-15'), now)).toBe(10);
    expect(yearsSince(parseDate('2016-10-16'), now)).toBe(9);
  });
  it('is empty for a missing or future date', () => {
    expect(yearsSince(null, now)).toBeNull();
    expect(yearsSince(parseDate('2027-01-01'), now)).toBeNull();
  });
});
