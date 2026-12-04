const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];
const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;
const DISPLAY = /^(\d{1,2}) ([A-Za-z]{3}) (\d{4})$/;

export const parseDate = (value: unknown): Date | null => {
  if (value instanceof Date) return isNaN(value.getTime()) ? null : value;
  if (typeof value !== 'string') return null;
  const text = value.trim();

  let year: number, month: number, day: number;
  const iso = ISO.exec(text);
  const display = DISPLAY.exec(text);
  if (iso) {
    [year, month, day] = [Number(iso[1]), Number(iso[2]), Number(iso[3])];
  } else if (display) {
    year = Number(display[3]);
    month =
      MONTHS.findIndex((m) => m.toLowerCase() === display[2].toLowerCase()) + 1;
    day = Number(display[1]);
  } else {
    return null;
  }

  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day
    ? date
    : null;
};

export const toIsoDate = (value: unknown): string => {
  const date = parseDate(value);
  return date ? date.toISOString().slice(0, 10) : '';
};

export const toDisplayDate = (value: unknown): string => {
  const date = parseDate(value);
  return date
    ? `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`
    : '';
};
