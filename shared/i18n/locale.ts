/**
 * House UI locale. This fork defaults to Mexican Spanish (es-MX).
 * Tests preload `BURROW_LANG=en` so English assertions keep working.
 *
 * Resolution order: explicit setLocale → BURROW_LANG → <html lang> → es-MX.
 */

export type BurrowLocale = 'es-MX' | 'en';

let override: BurrowLocale | null = null;

function normalize(raw: string | null | undefined): BurrowLocale | null {
  const value = (raw ?? '').trim().toLowerCase();
  if (!value) return null;
  if (value === 'en' || value.startsWith('en-') || value === 'english') return 'en';
  if (value === 'es' || value.startsWith('es-') || value === 'spanish' || value === 'español' || value === 'espanol') {
    return 'es-MX';
  }
  return null;
}

export function locale(): BurrowLocale {
  if (override) return override;
  if (typeof process !== 'undefined') {
    const fromEnv = normalize(process.env?.BURROW_LANG);
    if (fromEnv) return fromEnv;
  }
  if (typeof document !== 'undefined') {
    const fromHtml = normalize(document.documentElement?.lang);
    if (fromHtml) return fromHtml;
  }
  return 'es-MX';
}

/** BCP 47 tag for Intl (dates, numbers, lists). */
export function intlLocale(loc: BurrowLocale = locale()): string {
  return loc === 'en' ? 'en-US' : 'es-MX';
}

/** Day-first British-style dates when English; Mexican Spanish otherwise. */
export function dateLocale(loc: BurrowLocale = locale()): string {
  return loc === 'en' ? 'en-GB' : 'es-MX';
}

export function setLocale(next: BurrowLocale | null): BurrowLocale {
  override = next;
  return locale();
}

export function isSpanish(loc: BurrowLocale = locale()): boolean {
  return loc !== 'en';
}
