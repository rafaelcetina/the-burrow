/**
 * Mexican Spanish (es-MX) locale for The Burrow.
 *
 * Spanish is the only UI language in this fork. Date/time helpers and shared
 * word lists live here so the portal, wall, and server say the same things.
 */

export const LOCALE = 'es-MX' as const;

/** House timezone fallback when BURROW_TZ is unset (Mexico City family). */
export const DEFAULT_TZ = 'America/Mexico_City';

/** Weekday names, Sunday-first — matches the wall calendar grid (Sunday–Saturday). */
export const WEEKDAYS_LONG = [
  'domingo',
  'lunes',
  'martes',
  'miércoles',
  'jueves',
  'viernes',
  'sábado',
] as const;

export const WEEKDAYS_SHORT = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'] as const;

export const WEEKDAYS_NARROW = ['D', 'L', 'M', 'X', 'J', 'V', 'S'] as const;

export const MONTHS_LONG = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
] as const;

export const MONTHS_SHORT = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
] as const;

/** Capitalize the first letter (for headings like "Lunes 16 de marzo"). */
export function capitalize(text: string): string {
  if (!text) return text;
  return text.charAt(0).toLocaleUpperCase(LOCALE) + text.slice(1);
}

/**
 * Normalize ICU thin/nbsp spaces so clock labels compare stably across engines.
 * Keeps 12-hour form with Spanish meridiems when hour12 is true.
 */
export function normalizeSpaces(text: string): string {
  return text.replace(/[\u202F\u00A0\u2009]/g, ' ').replace(/\s+/g, ' ').trim();
}

/** `2:00 p.m.` in es-MX (12-hour, matching the app's existing hour12 clocks). */
export function formatClock(ms: number, timeZone: string): string {
  return normalizeSpaces(
    new Intl.DateTimeFormat(LOCALE, {
      timeZone,
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(ms)),
  );
}

/** `sábado 21 de noviembre` — wall/header long date. */
export function formatLongDate(ms: number, timeZone: string): string {
  return normalizeSpaces(
    new Intl.DateTimeFormat(LOCALE, {
      timeZone,
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(new Date(ms)),
  );
}

/** `sáb 21 nov` — short date when the header is crowded. */
export function formatShortDate(ms: number, timeZone: string): string {
  return normalizeSpaces(
    new Intl.DateTimeFormat(LOCALE, {
      timeZone,
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    }).format(new Date(ms)),
  );
}

/** `sábado, 21 de noviembre de 2026` — Daily Burrow masthead. */
export function formatBroadsheetDate(ms: number, timeZone: string): string {
  return normalizeSpaces(
    new Intl.DateTimeFormat(LOCALE, {
      timeZone,
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(ms)),
  );
}

/**
 * Fixed Mexican holidays shown as automatic countdowns (same 60-day horizon
 * as Christmas/birthdays). Variable-date holidays are computed separately.
 *
 * Brand note: Navidad keeps the familiar Christmas countdown; US-only holidays
 * (Thanksgiving, July 4, etc.) are not included.
 */
export const MEXICAN_HOLIDAYS: readonly { monthDay: string; label: string; aliases: readonly string[] }[] = [
  { monthDay: '01-01', label: 'Año Nuevo', aliases: ['ano nuevo', 'año nuevo', 'new year', 'new years', 'new year\'s day'] },
  { monthDay: '01-06', label: 'Día de Reyes', aliases: ['reyes', 'dia de reyes', 'día de reyes', 'three kings', 'epiphany'] },
  { monthDay: '02-02', label: 'Día de la Candelaria', aliases: ['candelaria', 'dia de la candelaria', 'día de la candelaria'] },
  { monthDay: '04-30', label: 'Día del Niño', aliases: ['dia del nino', 'día del niño', 'children\'s day', 'dia de los ninos'] },
  { monthDay: '05-10', label: 'Día de las Madres', aliases: ['dia de las madres', 'día de las madres', 'mother\'s day', 'mothers day'] },
  { monthDay: '09-16', label: 'Día de la Independencia', aliases: ['independencia', 'dia de la independencia', 'día de la independencia', '16 de septiembre'] },
  { monthDay: '11-01', label: 'Día de Todos los Santos', aliases: ['todos los santos', 'dia de todos los santos', 'all saints'] },
  { monthDay: '11-02', label: 'Día de Muertos', aliases: ['dia de muertos', 'día de muertos', 'day of the dead'] },
  { monthDay: '11-20', label: 'Día de la Revolución', aliases: ['revolucion', 'revolución', 'dia de la revolucion', 'día de la revolución'] },
  { monthDay: '12-12', label: 'Día de la Virgen de Guadalupe', aliases: ['guadalupe', 'virgen de guadalupe', 'dia de la virgen'] },
  { monthDay: '12-24', label: 'Nochebuena', aliases: ['nochebuena', 'christmas eve'] },
  { monthDay: '12-25', label: 'Navidad', aliases: ['navidad', 'christmas', 'christmas day'] },
];

/** Third Sunday of June — Día del Padre in Mexico. */
export function fathersDayMonthDay(year: number): string {
  // June 1..7: find first Sunday, then add 14 days for the third Sunday.
  const june1 = new Date(Date.UTC(year, 5, 1));
  const dow = june1.getUTCDay(); // 0 = Sunday
  const firstSunday = 1 + ((7 - dow) % 7);
  const thirdSunday = firstSunday + 14;
  return `06-${String(thirdSunday).padStart(2, '0')}`;
}

export function holidayAliases(): Map<string, { monthDay: string; label: string }> {
  const map = new Map<string, { monthDay: string; label: string }>();
  for (const holiday of MEXICAN_HOLIDAYS) {
    map.set(foldKey(holiday.label), holiday);
    for (const alias of holiday.aliases) map.set(foldKey(alias), holiday);
  }
  map.set(foldKey('día del padre'), { monthDay: 'fathers-day', label: 'Día del Padre' });
  map.set(foldKey('dia del padre'), { monthDay: 'fathers-day', label: 'Día del Padre' });
  map.set(foldKey('father\'s day'), { monthDay: 'fathers-day', label: 'Día del Padre' });
  map.set(foldKey('fathers day'), { monthDay: 'fathers-day', label: 'Día del Padre' });
  return map;
}

function foldKey(text: string): string {
  return text
    .normalize('NFC')
    .toLocaleLowerCase(LOCALE)
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/['’]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
