import { api, GuidedConflictError, type GuidedAnswer, type GuidedTask, type GuidedView, type ReviewQueue } from './api.ts';
import { buildPassagePlan } from './guided-passage.ts';

export type GuidedAction = GuidedAnswer | 'reveal' | 'continue' | 'finish' | 'resume';
export type GuidedCommand = { action: GuidedAction; revision: number | null; key?: string };
export type GuidedResult = { view: GuidedView | null; changedElsewhere: boolean };

/** A fresh key per answer, retained verbatim if the caller retries that answer. */
export function guidedCommand(view: GuidedView, action: GuidedAction): GuidedCommand {
  return { action, revision: view.revision,
    // getRandomValues also works on the family's plain-HTTP LAN origin;
    // randomUUID is restricted to secure contexts (including localhost).
    ...(['ready', 'success', 'miss', 'help'].includes(action)
      ? { key: Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('') } : {}) };
}

export async function saveGuided(command: GuidedCommand, deckId?: string): Promise<GuidedResult> {
  try {
    const { action, revision } = command;
    const view = action === 'reveal' ? await api.guidedReveal(revision, deckId)
      : action === 'continue' ? await api.guidedContinue(revision, deckId)
      : action === 'finish' ? await api.guidedFinish()
      : action === 'resume' ? await api.guidedStart(deckId)
      : await api.guidedAnswer(revision, command.key!, action, deckId);
    return { view, changedElsewhere: false };
  } catch (error) {
    if (!(error instanceof GuidedConflictError)) throw error;
    // Resume an existing task exactly. If it was invalidated, explicitly serve
    // the preview so the learner can move on without retrying the stale answer.
    const current = error.current ?? (await api.queue(40, deckId)).guided ?? null;
    return { view: current?.preview ? await api.guidedStart(deckId) : current, changedElsewhere: true };
  }
}

export function opensGuided(queue: ReviewQueue, deckId?: string, cardsOnly = false, hasVerses = true): boolean {
  return !!queue.guided && !cardsOnly && hasVerses && (!deckId || queue.guided.workCount > 0 || queue.cards.length === 0);
}

export function guidedCardsHref(deckId?: string): string {
  return `/review?cards=1${deckId ? `&deck=${encodeURIComponent(deckId)}` : ''}`;
}

export function guidedTarget(task: GuidedTask) {
  if (!task.targetKey) return undefined;
  return buildPassagePlan(task.tokens.map(token => token.text).join('')).targets.find(target => target.key === task.targetKey);
}

export function guidedInstruction(task: GuidedTask): string {
  if (task.kind === 'read') return 'Lee este pasaje en voz alta.';
  if (task.phase !== 'question') return task.outcome === 'help' || task.outcome === 'miss'
    ? 'Lee con apoyo.' : task.kind === 'recall' ? 'Revisa las palabras que recordaste.' : 'Revisa las palabras que dijiste.';
  if (task.kind === 'recall') return 'Intenta el pasaje de memoria.';
  if (task.kind === 'supported') return 'Usa las primeras letras para decir el pasaje.';
  return guidedTarget(task)?.kind === 'phrase' ? 'Di la frase que falta en voz alta.' : 'Di la palabra que falta en voz alta.';
}

/** The server supplies the answered target's result, including after reload.
 * This device's answer count cannot establish a rest or later-day learning. */
export function guidedFeedback(task: GuidedTask): string {
  if (task.phase !== 'feedback') return '';
  if (task.kind === 'read') return 'Ahora prueba una parte pequeña, con las palabras de alrededor aquí para ayudarte.';
  if (task.kind === 'recall') return task.outcome === 'success'
    ? 'Recordaste el pasaje sin ayuda. Eso cuenta para su próxima repaso.'
    : 'Lee el pasaje con apoyo. Eso vuelve a traer la práctica guiada y no cuenta como recuerdo sin ayuda.';
  if (task.kind === 'supported') return task.outcome === 'success'
    ? 'Las primeras letras te ayudaron a practicar todo el pasaje. Es práctica con apoyo, no una prueba de memoria sin ayuda.'
    : 'Lee con el pasaje completo. Mantén este apoyo mientras las palabras se vuelven familiares.';
  if (task.targetResult === 'learned') return 'Recordaste estas palabras en un día nuevo. La próxima vez se ocultará un poco más del pasaje.';
  if (task.targetResult === 'placed') return 'Recordaste estas palabras. La próxima vez se ocultará un poco más del pasaje.';
  if (task.targetResult === 'rested_successes') return 'Recordaste estas mismas palabras dos veces, con otra práctica en medio. Déjalas aquí por hoy; revísalas otro día antes de hacer la tarea más difícil.';
  if (task.targetResult === 'rested_misses') return 'Dejemos estas palabras por hoy. Volveremos con apoyo otro día.';
  return task.outcome === 'success'
    ? 'Mantén este mismo objetivo pequeño. Lo intentaremos otra vez después de otras palabras; sin espacios extra todavía.'
    : 'Di las palabras resaltadas mientras se ven. Intentaremos este mismo objetivo después de otra práctica, con su primera letra para ayudarte.';
}

export function guidedMinutes(value: string): number | null {
  if (!value.trim()) return null;
  const minutes = Number(value);
  return Number.isInteger(minutes) && minutes >= 1 && minutes <= 60 ? minutes : null;
}
