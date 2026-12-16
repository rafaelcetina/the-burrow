import { WEEKDAYS_LONG } from './locale.ts';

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
const daysEs = [...WEEKDAYS_LONG] as string[];
const days = daysEs;

const ordinalsEn = ['last', 'first', 'second', 'third', 'fourth', 'fifth'];
const ordinalsEs = ['último', 'primer', 'segundo', 'tercer', 'cuarto', 'quinto'];
const ordinals = ordinalsEs;

const dayIndex = (name: string): number => {
  const folded = name.normalize('NFC').toLocaleLowerCase('es-MX');
  const es = daysEs.indexOf(folded as (typeof WEEKDAYS_LONG)[number]);
  if (es !== -1) return es;
  const cap = name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
  return daysEn.indexOf(cap);
};

const ordinalIndex = (word: string): number => {
  const folded = word.normalize('NFC').toLocaleLowerCase('es-MX');
  const es = ordinalsEs.indexOf(folded);
  if (es !== -1) return es === 0 ? -1 : es;
  return ordinalsEn.indexOf(word.toLowerCase()) === 0 ? -1 : ordinalsEn.indexOf(word.toLowerCase());
};

export function ruleSignature(rule: TaskRule): string {
  if (rule.freq === 'once') return JSON.stringify(['once', rule.date ?? null]);
  const details = rule.freq === 'weekly' ? [...rule.weekdays].sort()
    : rule.freq === 'monthly' ? ('monthday' in rule ? [rule.monthday] : [rule.ordinal, rule.weekday]) : [];
  return JSON.stringify([rule.freq, rule.interval, details, rule.until ?? null]);
}

export function ruleWords(rule: TaskRule): string {
  if (rule.freq === 'once')
    return rule.date ? `una vez el ${rule.date}` : 'una vez';
  let words: string;
  const n = rule.interval;
  if (rule.freq === 'daily')
    words = n === 1 ? 'cada día' : n === 2 ? 'día por medio' : `cada ${n} días`;
  else if (rule.freq === 'weekly') {
    if (n === 1 && JSON.stringify(rule.weekdays) === '[1,2,3,4,5]')
      words = 'días entre semana';
    else {
      const join = rule.weekdays.map((d) => days[d]).join(' y ');
      words = n === 1 ? `cada ${join}` : n === 2 ? `cada dos semanas los ${join}` : `cada ${n} semanas los ${join}`;
    }
  } else {
    const prefix = n === 1 ? 'cada mes' : `cada ${n} meses`;
    words = 'monthday' in rule
      ? `${prefix} el día ${rule.monthday}`
      : `${prefix} el ${ordinals[rule.ordinal === -1 ? 0 : rule.ordinal]} ${days[rule.weekday]}`;
  }
  return words + (rule.until ? ` hasta ${rule.until}` : '');
}

function parseBody(body: string): TaskRule {
  let rule: TaskRule;
  let m: RegExpMatchArray | null;
  const dayPat = `(?:${[...daysEs, ...daysEn].join('|')})`;
  const ordPat = `(?:${[...ordinalsEs, ...ordinalsEn].join('|')})`;

  if (body === 'once' || body === 'una vez')
    rule = { freq: 'once' };
  else if ((m = body.match(/^once on (\d{4}-\d{2}-\d{2})$/)) || (m = body.match(/^una vez el (\d{4}-\d{2}-\d{2})$/)))
    rule = { freq: 'once', date: m[1]! };
  else if (
    body === 'every day' || body === 'cada día' || body === 'cada dia'
    || body === 'every other day' || body === 'día por medio' || body === 'dia por medio'
    || (m = body.match(/^every (\d+) days$/))
    || (m = body.match(/^cada (\d+) días?$/) || body.match(/^cada (\d+) dias?$/))
  )
    rule = {
      freq: 'daily',
      interval: body === 'every day' || body === 'cada día' || body === 'cada dia' ? 1
        : body === 'every other day' || body === 'día por medio' || body === 'dia por medio' ? 2
          : Number(m![1]),
    };
  else if (body === 'weekdays' || body === 'días entre semana' || body === 'dias entre semana')
    rule = { freq: 'weekly', interval: 1, weekdays: [1, 2, 3, 4, 5] };
  else if ((m = body.match(new RegExp(
    `^(?:every( other| \\d+ weeks? on)?|cada(?: dos)?(?: \\d+)? semanas? los?) ${dayPat}(?: y ${dayPat})*$`,
    'i',
  )))) {
    const enPrefix = body.match(/^every( other| \d+ weeks on)? /);
    const esPrefix = body.match(/^cada(?: (dos|\d+))? semanas? los /);
    let interval = 1;
    if (enPrefix) {
      const prefix = enPrefix[1] ?? '';
      interval = prefix === '' ? 1 : prefix === ' other' ? 2 : Number(prefix.trim().split(' ')[0]);
    } else if (esPrefix) {
      const p = esPrefix[1];
      interval = p === 'dos' ? 2 : p ? Number(p) : 1;
    }
    const tail = body.replace(/^every( other| \d+ weeks on)? /, '').replace(/^cada(?: (?:dos|\d+))? semanas? los /, '');
    const list = tail.split(/\s+y\s+|\s+and\s+/i);
    rule = { freq: 'weekly', interval, weekdays: list.map((d) => dayIndex(d.trim())) };
  } else if ((m = body.match(new RegExp(
    `^every (month|\\d+ months) on (day (\\d+)|the (${ordPat}) (${dayPat}))$`,
    'i',
  ))) || (m = body.match(new RegExp(
    `^cada (?:(mes)|(\\d+) meses) (?:el día (\\d+)|el (${ordPat}) (${dayPat}))$`,
    'i',
  )))) {
    let interval: number;
    let monthday: number | undefined;
    let ordinal: number | undefined;
    let weekday: number | undefined;
    if (m[1] === 'month' || m[1] === 'mes') {
      interval = 1;
      if (m[3]) monthday = Number(m[3]);
      else if (m[4] && m[5]) { ordinal = ordinalIndex(m[4]); weekday = dayIndex(m[5]); }
      else if (m[2]) interval = Number(m[2]);
    } else {
      interval = Number(m[1]?.split(' ')[0] ?? m[2]);
      if (m[3]) monthday = Number(m[3]);
      else if (m[4] && m[5]) { ordinal = ordinalIndex(m[4]); weekday = dayIndex(m[5]); }
    }
    rule = monthday !== undefined
      ? { freq: 'monthly', interval, monthday }
      : { freq: 'monthly', interval, ordinal: ordinal!, weekday: weekday! };
  } else
    throw new Error('elige cada cuánto, con palabras sencillas');
  return rule;
}

export function parseRule(input: string): TaskRule {
  const text = input.trim().replace(/\s+/g, ' ');
  let body = text;
  let until: string | undefined;
  for (const sep of [' until ', ' hasta ']) {
    const pieces = text.split(sep);
    if (pieces.length > 2)
      throw new Error('elige una sola fecha de fin');
    if (pieces.length === 2) {
      body = pieces[0]!;
      until = pieces[1];
      break;
    }
  }
  const rule = parseBody(body!);
  if (until) {
    if (rule.freq === 'once')
      throw new Error('una sola vez no lleva fecha de fin');
    return validateRule({ ...rule, until });
  }
  return validateRule(rule);
}

export function validTaskDay(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
}

export function validateRule(value: unknown): TaskRule {
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw new Error('elige cada cuánto');
  const r = value as Record<string, unknown>;
  let keys: string[];
  if (r.freq === 'once') {
    keys = ['freq', 'date'];
    if (r.date !== undefined && !validTaskDay(r.date))
      throw new Error('elige una fecha válida');
  } else {
    if (!Number.isInteger(r.interval) || Number(r.interval) < 1 || Number(r.interval) > 365)
      throw new Error('el intervalo va de 1 a 365');
    if (r.until !== undefined && !validTaskDay(r.until))
      throw new Error('elige una fecha de fin válida');
    if (r.freq === 'daily')
      keys = ['freq', 'interval', 'until'];
    else if (r.freq === 'weekly') {
      keys = ['freq', 'interval', 'weekdays', 'until'];
      if (!Array.isArray(r.weekdays) || !r.weekdays.length || new Set(r.weekdays).size !== r.weekdays.length || r.weekdays.some((d) => !Number.isInteger(d) || d < 0 || d > 6))
        throw new Error('elige los días de la semana');
    } else if (r.freq === 'monthly') {
      if ('monthday' in r) {
        keys = ['freq', 'interval', 'monthday', 'until'];
        if (!Number.isInteger(r.monthday) || Number(r.monthday) < 1 || Number(r.monthday) > 31)
          throw new Error('elige un día del mes');
      } else {
        keys = ['freq', 'interval', 'ordinal', 'weekday', 'until'];
        if (![-1, 1, 2, 3, 4, 5].includes(Number(r.ordinal)) || !Number.isInteger(r.ordinal) || !Number.isInteger(r.weekday) || Number(r.weekday) < 0 || Number(r.weekday) > 6)
          throw new Error('elige un día fijo del mes');
      }
    } else
      throw new Error('elige cada cuánto');
  }
  if (Object.keys(r).some((k) => !keys.includes(k)))
    throw new Error('campo de repetición desconocido');
  return value as TaskRule;
}