/**
 * Mexican holidays for automatic wall countdowns (within AUTO_HORIZON_DAYS).
 * Fixed dates use MM-DD; floating dates take the house year.
 */

export type HolidayDef = {
  /** Stable id fragment: holiday:<key>:<YYYY-MM-DD>. */
  key: string;
  /** Display label (Spanish). English catalogue overrides via t() when needed. */
  labelEs: string;
  labelEn: string;
  /** Fixed month-day, or a function of the year. */
  monthDay: string | ((year: number) => string);
};

function nthWeekday(year: number, month: number, weekday: number, n: number): string {
  // month 1-12; weekday 0=Sun … 6=Sat; n=1 first, n=-1 last
  if (n > 0) {
    const first = new Date(Date.UTC(year, month - 1, 1));
    const offset = (weekday - first.getUTCDay() + 7) % 7;
    const day = 1 + offset + (n - 1) * 7;
    return `${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }
  const last = new Date(Date.UTC(year, month, 0));
  const offset = (last.getUTCDay() - weekday + 7) % 7;
  const day = last.getUTCDate() - offset;
  return `${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/** Holidays shown on the kitchen wall countdown lane for a Mexico City family. */
export const MX_HOLIDAYS: readonly HolidayDef[] = [
  { key: 'new-year', labelEs: 'Año Nuevo', labelEn: 'New Year', monthDay: '01-01' },
  { key: 'reyes', labelEs: 'Día de Reyes', labelEn: 'Three Kings Day', monthDay: '01-06' },
  {
    key: 'constitution',
    labelEs: 'Día de la Constitución',
    labelEn: 'Constitution Day',
    monthDay: (y) => nthWeekday(y, 2, 1, 1), // first Monday of February
  },
  { key: 'candelaria', labelEs: 'Día de la Candelaria', labelEn: 'Candlemas', monthDay: '02-02' },
  {
    key: 'juarez',
    labelEs: 'Natalicio de Benito Juárez',
    labelEn: "Benito Juárez's Birthday",
    monthDay: (y) => nthWeekday(y, 3, 1, 3), // third Monday of March
  },
  { key: 'nino', labelEs: 'Día del Niño', labelEn: "Children's Day", monthDay: '04-30' },
  { key: 'trabajo', labelEs: 'Día del Trabajo', labelEn: 'Labor Day', monthDay: '05-01' },
  { key: 'madres', labelEs: 'Día de las Madres', labelEn: "Mother's Day", monthDay: '05-10' },
  {
    key: 'padres',
    labelEs: 'Día del Padre',
    labelEn: "Father's Day",
    monthDay: (y) => nthWeekday(y, 6, 0, 3), // third Sunday of June
  },
  { key: 'independencia', labelEs: 'Día de la Independencia', labelEn: 'Independence Day', monthDay: '09-16' },
  { key: 'muertos', labelEs: 'Día de Muertos', labelEn: 'Day of the Dead', monthDay: '11-02' },
  {
    key: 'revolution',
    labelEs: 'Día de la Revolución',
    labelEn: 'Revolution Day',
    monthDay: (y) => nthWeekday(y, 11, 1, 3), // third Monday of November
  },
  { key: 'guadalupe', labelEs: 'Día de la Virgen de Guadalupe', labelEn: 'Our Lady of Guadalupe', monthDay: '12-12' },
  { key: 'nochebuena', labelEs: 'Nochebuena', labelEn: 'Christmas Eve', monthDay: '12-24' },
  { key: 'navidad', labelEs: 'Navidad', labelEn: 'Christmas', monthDay: '12-25' },
];

export function holidayLabel(def: HolidayDef, lang: 'es' | 'en'): string {
  return lang === 'en' ? def.labelEn : def.labelEs;
}

export function holidayMonthDay(def: HolidayDef, year: number): string {
  return typeof def.monthDay === 'function' ? def.monthDay(year) : def.monthDay;
}
