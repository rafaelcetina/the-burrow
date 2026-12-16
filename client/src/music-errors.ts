import { t, type MessageKey } from '../../shared/i18n/index.ts';

const keys = {
  rooms: 'musicErrors.rooms',
  browse: 'musicErrors.browse',
  queue: 'musicErrors.queue',
  search: 'musicErrors.search',
  collection: 'musicErrors.collection',
  command: 'musicErrors.command',
  heart: 'musicErrors.heart',
  target: 'musicErrors.target',
  keeper: 'musicErrors.keeper',
} as const satisfies Record<string, MessageKey>;

/** Only the Music API boundary constructs these after applying its response policy. */
export class MusicRequestError extends Error {}
export function musicFailure(context: keyof typeof keys, error?: unknown) {
  return error instanceof MusicRequestError ? error.message : t(keys[context]);
}
