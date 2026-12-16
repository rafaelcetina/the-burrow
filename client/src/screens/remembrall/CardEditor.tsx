import { goTo, REMEMBRALL_PATHS } from './paths.ts';

/** Edit. A stub until P8c builds it ; dormant, like every screen in this folder. */
export function CardEditor({ go }: { note: string; deck: string | null; go: (to: string) => void }) {
  return (
    <section className="ak-stub" aria-label="Editar">
      <p className="ak-empty">Editar aún no está listo.</p>
      <a className="ak-link" href={REMEMBRALL_PATHS.decks()} onClick={goTo(go, REMEMBRALL_PATHS.decks())}>Mazos</a>
    </section>
  );
}