/**
 * House date, time, number and list formatting for the active locale.
 * Machine day keys (YYYY-MM-DD) stay en-CA / ISO and are not localised.
 */

import { dateLocale, intlLocale, locale, type BurrowLocale } from './locale.ts';

const cache = new Map<string, Intl.DateTimeFormat>();

function formatter(key: string, loc: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const id = `${loc}|${key}|${JSON.stringify(options)}`;
  let fmt = cache.get(id);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat(loc, options);
    cache.set(id, fmt);
  }
  return fmt;
}

/** Wall / portal clock: "2:00 PM" (en) or "2:00 p.m." (es-MX). */
export function formatClock(at: Date, timeZone: string, loc: BurrowLocale = locale()): string {
  return formatter('clock', intlLocale(loc), {
    timeZone,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(at);
}

export type ClockParts = { time: string; half: string; label: string };

/** Split clock for layouts that put AM/PM in a separate span. */
export function formatClockParts(at: Date, timeZone: string, loc: BurrowLocale = locale()): ClockParts {
  const parts = formatter('clockParts', intlLocale(loc), {
    timeZone,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).formatToParts(at);
  const hour = parts.find((p) => p.type === 'hour')?.value ?? '';
  const minute = parts.find((p) => p.type === 'minute')?.value ?? '';
  const period = parts.find((p) => p.type === 'dayPeriod')?.value ?? '';
  const half = loc === 'en' ? period.toUpperCase() : period || periodFromHour(hour);
  return { time: `${hour}:${minute}`, half, label: `${hour}:${minute} ${half}`.trim() };
}

function periodFromHour(hour: string): string {
  const h = Number(hour);
  if (!Number.isFinite(h)) return '';
  return h >= 12 ? 'p.m.' : 'a.m.';
}

/** "Saturday 21 November" / "sábado 21 de noviembre". */
export function formatLongDate(at: Date, timeZone?: string, loc: BurrowLocale = locale()): string {
  const options: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    ...(timeZone ? { timeZone } : {}),
  };
  return formatter('longDate', dateLocale(loc), options).format(at).replace(',', '');
}

/** "Sat 21 November" / "sáb 21 de noviembre". */
export function formatShortDate(at: Date, timeZone?: string, loc: BurrowLocale = locale()): string {
  const options: Intl.DateTimeFormatOptions = {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    ...(timeZone ? { timeZone } : {}),
  };
  return formatter('shortDate', dateLocale(loc), options).format(at).replace(',', '');
}

/** "Saturday · 26 September" / "sábado · 26 de septiembre". */
export function formatHomeDateLine(at: Date, timeZone?: string, loc: BurrowLocale = locale()): string {
  const weekday = formatter('weekday', dateLocale(loc), {
    weekday: 'long',
    ...(timeZone ? { timeZone } : {}),
  }).format(at);
  const dayMonth = formatter('dayMonth', dateLocale(loc), {
    day: 'numeric',
    month: 'long',
    ...(timeZone ? { timeZone } : {}),
  }).format(at);
  return `${weekday} · ${dayMonth}`;
}

export function weekdayName(at: Date, style: 'long' | 'short' | 'narrow' = 'long', timeZone?: string, loc: BurrowLocale = locale()): string {
  return formatter(`weekday-${style}`, dateLocale(loc), {
    weekday: style,
    ...(timeZone ? { timeZone } : {}),
  }).format(at);
}

export function monthName(at: Date, style: 'long' | 'short' | 'narrow' = 'long', timeZone?: string, loc: BurrowLocale = locale()): string {
  return formatter(`month-${style}`, dateLocale(loc), {
    month: style,
    ...(timeZone ? { timeZone } : {}),
  }).format(at);
}

/** Weekday names Sunday→Saturday for the active locale. */
export function weekdayNames(style: 'long' | 'short' = 'long', loc: BurrowLocale = locale()): string[] {
  const base = Date.UTC(2024, 0, 7); // Sunday
  return Array.from({ length: 7 }, (_, i) =>
    weekdayName(new Date(base + i * 86_400_000), style, 'UTC', loc),
  );
}

export function monthNames(style: 'long' | 'short' = 'long', loc: BurrowLocale = locale()): string[] {
  return Array.from({ length: 12 }, (_, i) =>
    monthName(new Date(Date.UTC(2024, i, 1)), style, 'UTC', loc),
  );
}

export function formatNumber(n: number, loc: BurrowLocale = locale()): string {
  return new Intl.NumberFormat(intlLocale(loc)).format(n);
}

export function joinList(items: readonly string[], loc: BurrowLocale = locale()): string {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0]!;
  try {
    return new Intl.ListFormat(intlLocale(loc), { style: 'long', type: 'conjunction' }).format(items);
  } catch {
    if (loc === 'en') {
      if (items.length === 2) return `${items[0]} and ${items[1]}`;
      return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;
    }
    if (items.length === 2) return `${items[0]} y ${items[1]}`;
    return `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}`;
  }
}
