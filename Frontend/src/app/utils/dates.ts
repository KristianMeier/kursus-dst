// Date helpers for 'YYYY-MM-DD' strings and Danish formatting.

/** Today's local date as 'YYYY-MM-DD'. */
export function todayString(now: Date = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** "Onsdag 2. december" */
export function formatLongDate(date: string): string {
  const text = new Intl.DateTimeFormat('da-DK', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`));
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "2. dec." */
export function formatShortDate(date: string): string {
  return new Intl.DateTimeFormat('da-DK', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`));
}

/** Danish number format, e.g. 1.250 */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat('da-DK').format(value);
}

export const WEEKDAY_NAMES = ['Man', 'Tir', 'Ons', 'Tor', 'Fre', 'Lør', 'Søn'];

/** '135' → 'Man, ons, fre'; '1234567' → 'Hver dag' */
export function describeWeekdays(weekdays: string): string {
  if (weekdays === '1234567') return 'Hver dag';
  if (weekdays === '12345') return 'Man–fre';
  const names = [...weekdays].map((digit) => WEEKDAY_NAMES[Number(digit) - 1].toLowerCase());
  const text = names.join(', ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}
