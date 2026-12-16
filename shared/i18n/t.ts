import { locale, type BurrowLocale } from './locale.ts';
import { en, es, type Messages } from './messages.ts';

const catalogues: Record<BurrowLocale, Messages> = { en, 'es-MX': es };

type NestedKey<T, P extends string = ''> = T extends string
  ? P
  : { [K in keyof T & string]: NestedKey<T[K], P extends '' ? K : `${P}.${K}`> }[keyof T & string];

export type MessageKey = NestedKey<Messages>;

function lookup(messages: Messages, key: string): string | undefined {
  const parts = key.split('.');
  let cur: unknown = messages;
  for (const part of parts) {
    if (!cur || typeof cur !== 'object') return undefined;
    cur = (cur as Record<string, unknown>)[part];
  }
  return typeof cur === 'string' ? cur : undefined;
}

export type Vars = Record<string, string | number>;

/** Look up a catalogue string and substitute `{name}` placeholders. */
export function t(key: MessageKey, vars?: Vars, loc: BurrowLocale = locale()): string {
  const primary = lookup(catalogues[loc], key);
  const fallback = loc === 'en' ? undefined : lookup(en, key);
  let out = primary ?? fallback ?? key;
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      out = out.replaceAll(`{${name}}`, String(value));
    }
  }
  return out;
}

export function messages(loc: BurrowLocale = locale()): Messages {
  return catalogues[loc];
}
