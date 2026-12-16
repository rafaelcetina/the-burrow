import { locale, t, weekdayNames } from './i18n/index.ts';
export type TaskRule = {
  freq: 'once';
  date?: string;
} | {
  freq: 'daily';
  interval: number;
  until?: string;
} | {
  freq: 'weekly';
  interval: number;
  weekdays: number[];
  until?: string;
} | {
  freq: 'monthly';
  interval: number;
  monthday: number;
  until?: string;
} | {
  freq: 'monthly';
  interval: number;
  ordinal: number;
  weekday: number;
  until?: string;
};
const daysEn = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const ordinalsEn = ['last', 'first', 'second', 'third', 'fourth', 'fifth'];
const ordinalsEs = ['último', 'primer', 'segundo', 'tercer', 'cuarto', 'quinto'];
function days() { return weekdayNames('long'); }
function ordinals() { return locale() === 'en' ? ordinalsEn : ordinalsEs; }
export function ruleSignature(rule:TaskRule):string {
  if(rule.freq==='once')return JSON.stringify(['once',rule.date??null]);
  const details=rule.freq==='weekly'?[...rule.weekdays].sort():rule.freq==='monthly'?('monthday' in rule?[rule.monthday]:[rule.ordinal,rule.weekday]):[];
  return JSON.stringify([rule.freq,rule.interval,details,rule.until??null]);
}
export function ruleWords(rule: TaskRule): string {
  if (rule.freq === 'once')
    return rule.date ? t('tasks.onceOn', { date: rule.date }) : t('tasks.once');
  let words: string;
  const n = rule.interval;
  const dayNames = days();
  const ord = ordinals();
  if (rule.freq === 'daily')
    words = n === 1 ? t('tasks.everyDay') : n === 2 ? t('tasks.everyOtherDay') : t('tasks.everyNDays', { n });
  else if (rule.freq === 'weekly') {
    if (n === 1 && JSON.stringify(rule.weekdays) === '[1,2,3,4,5]')
      words = t('tasks.weekdays');
    else {
      const prefix = n === 1 ? t('tasks.every') : n === 2 ? t('tasks.everyOther') : t('tasks.everyNWeeksOn', { n });
      words = `${prefix} ${rule.weekdays.map(d => dayNames[d]).join(` ${t('tasks.and')} `)}`;
    }
  }
  else {
    const prefix = n === 1 ? t('tasks.everyMonth') : t('tasks.everyNMonths', { n });
    words = 'monthday' in rule
      ? `${prefix} ${t('tasks.onDay', { n: rule.monthday })}`
      : `${prefix} ${t('tasks.onThe', { ordinal: ord[rule.ordinal === -1 ? 0 : rule.ordinal], weekday: dayNames[rule.weekday] })}`;
  }
  return words + (rule.until ? ` ${t('tasks.until')} ${rule.until}` : '');
}
export function parseRule(input: string): TaskRule {
  const text = input.trim().replace(/\s+/g, ' ');
  const pieces = text.split(' until ');
  if (pieces.length > 2)
    throw new Error('choose one end date');
  const [body, until] = pieces;
  let rule: TaskRule;
  let m: RegExpMatchArray | null;
  if (body === 'once')
    rule = { freq: 'once' };
  else if ((m = body!.match(/^once on (\d{4}-\d{2}-\d{2})$/)))
    rule = { freq: 'once', date: m[1]! };
  else if (body === 'every day' || body === 'every other day' || (m = body!.match(/^every (\d+) days$/)))
    rule = { freq: 'daily', interval: body === 'every day' ? 1 : body === 'every other day' ? 2 : Number(m![1]) };
  else if (body === 'weekdays')
    rule = { freq: 'weekly', interval: 1, weekdays: [1, 2, 3, 4, 5] };
  else if ((m = body!.match(/^every( other| \d+ weeks on)? (Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)( and (Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday))*$/))) {
    const prefix = m[1] ?? '';
    rule = { freq: 'weekly', interval: prefix === '' ? 1 : prefix === ' other' ? 2 : Number(prefix.trim().split(' ')[0]), weekdays: body!.slice(('every' + prefix + ' ').length).split(' and ').map(d => daysEn.indexOf(d)) };
  }
  else if ((m = body!.match(/^every (month|\d+ months) on (day (\d+)|the (last|first|second|third|fourth|fifth) (Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday))$/))) {
    const interval = m[1] === 'month' ? 1 : Number(m[1]!.split(' ')[0]);
    rule = m[3] ? { freq: 'monthly', interval, monthday: Number(m[3]) } : { freq: 'monthly', interval, ordinal: m[4] === 'last' ? -1 : ordinalsEn.indexOf(m[4]!), weekday: daysEn.indexOf(m[5]!) };
  }
  else
    throw new Error('choose how often in plain words');
  if (until) {
    if (rule.freq === 'once')
      throw new Error('once has no end date');
    rule = { ...rule, until };
  }
  return validateRule(rule);
}
export function validTaskDay(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
}
export function validateRule(value: unknown): TaskRule {
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw new Error('choose how often');
  const r = value as Record<string, unknown>;
  let keys: string[];
  if (r.freq === 'once') {
    keys = ['freq', 'date'];
    if (r.date !== undefined && !validTaskDay(r.date))
      throw new Error('choose a real date');
  }
  else {
    if (!Number.isInteger(r.interval) || Number(r.interval) < 1 || Number(r.interval) > 365)
      throw new Error('interval must be 1 to 365');
    if (r.until !== undefined && !validTaskDay(r.until))
      throw new Error('choose a real end date');
    if (r.freq === 'daily')
      keys = ['freq', 'interval', 'until'];
    else if (r.freq === 'weekly') {
      keys = ['freq', 'interval', 'weekdays', 'until'];
      if (!Array.isArray(r.weekdays) || !r.weekdays.length || new Set(r.weekdays).size !== r.weekdays.length || r.weekdays.some(d => !Number.isInteger(d) || d < 0 || d > 6))
        throw new Error('choose weekdays');
    }
    else if (r.freq === 'monthly') {
      if ('monthday' in r) {
        keys = ['freq', 'interval', 'monthday', 'until'];
        if (!Number.isInteger(r.monthday) || Number(r.monthday) < 1 || Number(r.monthday) > 31)
          throw new Error('choose a day of the month');
      }
      else {
        keys = ['freq', 'interval', 'ordinal', 'weekday', 'until'];
        if (![-1, 1, 2, 3, 4, 5].includes(Number(r.ordinal)) || !Number.isInteger(r.ordinal) || !Number.isInteger(r.weekday) || Number(r.weekday) < 0 || Number(r.weekday) > 6)
          throw new Error('choose a monthly weekday');
      }
    }
    else
      throw new Error('choose how often');
  }
  if (Object.keys(r).some(k => !keys.includes(k)))
    throw new Error('unknown recurrence field');
  return value as TaskRule;
}
