/**
 * What the note board says, worked out with no React (run ISA
 * wall-kit F6). Every state is said in words, never by a
 * colour alone (Alex is colourblind), and every count is a number in words.
 */
import { t } from '../../../../shared/i18n/index.ts';
import { houseClock } from '../home/header.ts';
import type { NoteBoardState } from './board.ts';

/** The wall stays on the note board this long after a line is finished (ISC-116). */
export const HOLD_AFTER_LINE = 90_000;

/** Saving, in two lines: the state and what it means. */
export function savingWords(state: Pick<NoteBoardState, 'saving' | 'owed' | 'savedAt'>): { line: string; sub: string; saved: boolean } {
  switch (state.saving) {
    case 'saving':
      return {
        line: t('note.saving'),
        sub: state.owed === 1 ? t('note.oneChange') : t('note.nChanges', { n: state.owed }),
        saved: false,
      };
    case 'waiting':
      return { line: t('note.notSavedYet'), sub: t('note.keptHere'), saved: false };
    case 'not-here':
      return { line: t('note.notSaved'), sub: t('note.mayNotWrite'), saved: false };
    case 'full':
      return { line: t('note.noteFull'), sub: t('note.clearToWrite'), saved: false };
    case 'refused':
      return { line: t('note.lineNotKept'), sub: t('note.couldNotSave'), saved: false };
    case 'saved': {
      if (!state.savedAt) return { line: t('note.saved'), sub: t('note.keptOnLift'), saved: true };
      const clock = houseClock(new Date(state.savedAt));
      return { line: `${t('note.saved')} · ${clock.time} ${clock.half}`, sub: t('note.keptOnLift'), saved: true };
    }
  }
}

/** The header's Undo: what it takes back, or that there is nothing to. */
export function undoWords(state: Pick<NoteBoardState, 'cleared' | 'strokes'>): { sub: string; can: boolean } {
  if (state.cleared) return { sub: t('note.bringBack'), can: true };
  if (state.strokes.length) return { sub: t('note.lastLine'), can: true };
  return { sub: t('note.nothingToUndo'), can: false };
}

export function clearWords(state: Pick<NoteBoardState, 'strokes'>): { sub: string; can: boolean } {
  return state.strokes.length ? { sub: t('note.undoFor10'), can: true } : { sub: t('note.nothingToClear'), can: false };
}

/** "Undo for 6 more seconds." while a clear can still be undone here. */
export function undoLeftWords(until: number, now: number): string {
  const left = Math.max(0, Math.ceil((until - now) / 1000));
  return left === 1 ? t('note.undoOneSecond') : t('note.undoNSeconds', { n: left });
}

/**
 * Whether the board holds the wall (ISC-116): a finger on the sheet, a line
 * finished within HOLD_AFTER_LINE, a clear whose Undo is still offered, or a
 * change the house has not yet saved.
 */
export function noteHolds(args: { fingerDown: boolean; lastLineAt: number | null; now: number; offered: boolean; owed: number }): boolean {
  return args.fingerDown
    || args.offered
    || args.owed > 0
    || (args.lastLineAt !== null && args.now - args.lastLineAt < HOLD_AFTER_LINE);
}
