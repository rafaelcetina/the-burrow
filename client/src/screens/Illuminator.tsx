import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  api,
  type AiImageModel,
  type IlluminatorApproveResult,
  type IlluminatorComponent,
  type IlluminatorComponentKind,
  type IlluminatorDraft,
  type IlluminatorDraftPatch,
  type IlluminatorPassage,
} from '../api.ts';
import { Masthead, plural } from '../ui.tsx';

type IlluminatorClient = Pick<
  typeof api,
  | 'passage'
  | 'generateIlluminatorSet'
  | 'updateIlluminatorDraft'
  | 'approveIlluminatorDraft'
>;

type IlluminatorLoader = Pick<
  IlluminatorClient,
  'passage' | 'generateIlluminatorSet'
>;

type FlowPhase =
  | 'idle'
  | 'resolving'
  | 'generating'
  | 'saving'
  | 'painting'
  | 'approving'
  | 'approved';

type GroupDefinition = {
  label: string;
  kinds: IlluminatorComponentKind[];
  note: string;
};

const GROUPS: GroupDefinition[] = [
  { label: 'Recitar', kinds: ['recite'], note: 'referencia y palabras, en ambos sentidos' },
  { label: 'La escalera', kinds: ['ladder'], note: 'espacio por espacio' },
  { label: 'Primeras letras', kinds: ['first-letters'], note: 'una guía por versículo' },
  { label: 'Cadena y mezcla', kinds: ['chain', 'scramble'], note: 'secuencia y orden' },
  { label: 'La iluminación', kinds: ['illumination'], note: 'mira, luego recita' },
  { label: 'Buenas preguntas', kinds: ['question'], note: 'escritas por el modelo, tuyas para editar' },
];

export type IlluminatorGroup = GroupDefinition & {
  components: IlluminatorComponent[];
};

export function groupIlluminatorComponents(
  components: IlluminatorComponent[],
): IlluminatorGroup[] {
  return GROUPS.map((group) => ({
    ...group,
    components: components.filter((component) =>
      group.kinds.includes(component.kind),
    ),
  })).filter((group) => group.components.length > 0);
}

export function approvedLearnerIds(draft: IlluminatorDraft): string[] {
  return draft.payload.learners
    .filter((learner) => learner.member && learner.checked)
    .map((learner) => learner.id);
}

export function questionEditPatch(
  componentId: string,
  prompt: string,
  answer: string,
): IlluminatorDraftPatch {
  return {
    component_id: componentId,
    prompt: prompt.trim(),
    answer: answer.trim(),
  };
}

export async function loadIlluminatorDraft(
  client: IlluminatorLoader,
  rawReference: string,
  onPassage: (passage: IlluminatorPassage) => void,
): Promise<{ passage: IlluminatorPassage; draft: IlluminatorDraft | null }> {
  const reference = rawReference.trim();
  const passage = await client.passage(reference);
  onPassage(passage);
  if (passage.existing) return { passage, draft: null };
  const draft = await client.generateIlluminatorSet(reference);
  return { passage, draft };
}

export function Illuminator({
  go,
  client = api,
}: {
  go: (href: string) => void;
  client?: IlluminatorClient;
}) {
  const [reference, setReference] = useState('');
  const [passage, setPassage] = useState<IlluminatorPassage | null>(null);
  const [draft, setDraft] = useState<IlluminatorDraft | null>(null);
  const [phase, setPhase] = useState<FlowPhase>('idle');
  const [problem, setProblem] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPrompt, setEditPrompt] = useState('');
  const [editAnswer, setEditAnswer] = useState('');
  const [approved, setApproved] = useState<IlluminatorApproveResult | null>(null);
  const [paintPrompt, setPaintPrompt] = useState('');
  const working = useRef(false);

  async function generate(event: FormEvent) {
    event.preventDefault();
    const requested = reference.trim();
    if (!requested || working.current) return;
    working.current = true;
    setProblem('');
    setDraft(null);
    setApproved(null);
    setPhase('resolving');
    try {
      const result = await loadIlluminatorDraft(
        client,
        requested,
        (resolved) => {
          setPassage(resolved);
          if (!resolved.existing) setPhase('generating');
        },
      );
      setReference(result.passage.canonical);
      setDraft(result.draft);
      setPhase('idle');
    } catch (error) {
      setPhase('idle');
      setProblem(problemMessage(error, 'Esa referencia no se resolvió en la Biblia de la familia.'));
    } finally {
      working.current = false;
    }
  }

  async function patchDraft(
    patch: IlluminatorDraftPatch,
    nextPhase: FlowPhase = 'saving',
  ): Promise<IlluminatorDraft | null> {
    if (!draft || working.current) return null;
    working.current = true;
    setProblem('');
    setPhase(nextPhase);
    try {
      const next = await client.updateIlluminatorDraft(draft.id, patch);
      setDraft(next);
      setPassage({ ...next.payload.passage, existing: null });
      setPhase('idle');
      return next;
    } catch (error) {
      setPhase('idle');
      setProblem(problemMessage(error, 'Ese cambio no se quedó en la página.'));
      return null;
    } finally {
      working.current = false;
    }
  }

  function beginEdit(component: IlluminatorComponent) {
    setEditingId(component.id);
    setEditPrompt(component.prompt);
    setEditAnswer(component.answer);
  }

  async function saveEdit() {
    if (!editingId || !editPrompt.trim() || !editAnswer.trim()) return;
    const saved = await patchDraft(
      questionEditPatch(editingId, editPrompt, editAnswer),
    );
    if (saved) setEditingId(null);
  }

  async function approve() {
    if (!draft || working.current) return;
    const userIds = approvedLearnerIds(draft);
    if (!userIds.length) {
      setProblem('Elige al menos un niño antes de aprobar el conjunto.');
      return;
    }
    working.current = true;
    setProblem('');
    setPhase('approving');
    try {
      const result = await client.approveIlluminatorDraft(draft.id, userIds);
      setApproved(result);
      setPhase('approved');
    } catch (error) {
      setPhase('idle');
      setProblem(problemMessage(error, 'El conjunto no llegó al mazo familiar.'));
    } finally {
      working.current = false;
    }
  }

  return (
    <div className="il-page">
      <Masthead
        title="The Illuminator"
        sub="Dale un pasaje. Él elige el tipo; tú apruebas la página."
      />
      <IlluminatorView
        reference={reference}
        passage={passage}
        draft={draft}
        phase={phase}
        problem={problem}
        editingId={editingId}
        editPrompt={editPrompt}
        editAnswer={editAnswer}
        approved={approved}
        onReference={(next) => {
          setReference(next);
          setProblem('');
        }}
        onGenerate={generate}
        onRegenerate={() => void patchDraft({ action: 'regenerate' })}
        onEdit={beginEdit}
        onEditPrompt={setEditPrompt}
        onEditAnswer={setEditAnswer}
        onSaveEdit={() => void saveEdit()}
        onCancelEdit={() => setEditingId(null)}
        onToggleAside={(component) =>
          void patchDraft({
            component_id: component.id,
            set_aside: !component.set_aside,
          })}
        paintPrompt={paintPrompt}
        onPaintPrompt={setPaintPrompt}
        onRepaint={(model) =>
          void patchDraft(
            {
              action: 'illustrate',
              model,
              prompt: paintPrompt.trim() || undefined,
            },
            'painting',
          )}
        onToggleLearner={(id, checked) =>
          void patchDraft({ user_id: id, checked })}
        onApprove={() => void approve()}
        onKeepDraft={() => go('/decks/family-verses')}
      />
    </div>
  );
}

export function IlluminatorView({
  reference,
  passage,
  draft,
  phase,
  problem,
  editingId,
  editPrompt,
  editAnswer,
  approved,
  onReference,
  onGenerate,
  onRegenerate,
  onEdit,
  onEditPrompt,
  onEditAnswer,
  onSaveEdit,
  onCancelEdit,
  onToggleAside,
  paintPrompt,
  onPaintPrompt,
  onRepaint,
  onToggleLearner,
  onApprove,
  onKeepDraft,
}: {
  reference: string;
  passage: IlluminatorPassage | null;
  draft: IlluminatorDraft | null;
  phase: FlowPhase;
  problem: string;
  editingId: string | null;
  editPrompt: string;
  editAnswer: string;
  approved?: IlluminatorApproveResult | null;
  onReference: (value: string) => void;
  onGenerate: (event: FormEvent) => void;
  onRegenerate: () => void;
  onEdit: (component: IlluminatorComponent) => void;
  onEditPrompt: (value: string) => void;
  onEditAnswer: (value: string) => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
  onToggleAside: (component: IlluminatorComponent) => void;
  paintPrompt: string;
  onPaintPrompt: (value: string) => void;
  onRepaint: (model: AiImageModel) => void;
  onToggleLearner: (id: string, checked: boolean) => void;
  onApprove: () => void;
  onKeepDraft?: () => void;
}) {
  const busy =
    phase === 'resolving' ||
    phase === 'generating' ||
    phase === 'saving' ||
    phase === 'painting' ||
    phase === 'approving';
  const displayedPassage =
    passage ?? (draft ? { ...draft.payload.passage, existing: null } : null);
  const paintPromptField = (
    <label className="il-paint-prompt">
      <span className="il-paint-prompt-label">
        Píntalo a tu manera — tus palabras van al pintor tal como las escribes
      </span>
      <input
        type="text"
        maxLength={300}
        value={paintPrompt}
        placeholder="cualquier imagen que haga pegar este versículo — caricatura, foto, lo que sea"
        disabled={busy || phase === 'approved'}
        onChange={(event) => onPaintPrompt(event.target.value)}
      />
    </label>
  );
  const active =
    draft?.payload.components.filter((component) => !component.set_aside) ?? [];
  const groups = draft
    ? groupIlluminatorComponents(draft.payload.components)
    : [];
  const groupedByLabel = new Map(groups.map((group) => [group.label, group]));
  const kinds = new Set(active.map((component) => component.kind)).size;
  const checked = draft ? approvedLearnerIds(draft) : [];

  return (
    <div className="il-desk">
      <form className="card il-reference" onSubmit={onGenerate}>
        <label className="il-cap" htmlFor="illuminator-reference">
          El pasaje
        </label>
        <div className="il-reference-row">
          <input
            id="illuminator-reference"
            className="il-reference-input"
            value={reference}
            onChange={(event) => onReference(event.target.value)}
            placeholder="Philippians 4:6–7"
            autoComplete="off"
          />
          <button
            className="il-primary btn"
            type="submit"
            disabled={busy || !reference.trim()}
          >
            {phase === 'resolving'
              ? 'Buscando el pasaje…'
              : phase === 'generating'
                ? 'Definiendo el tipo…'
                : 'Generar el conjunto'}
          </button>
        </div>

        {displayedPassage ? (
          <>
            <p className="il-passage">
              {displayedPassage.verses.map((verse) => (
                <span className="il-verse" key={verse.n}>
                  <sup className="il-vnum">{verse.n}</sup>
                  {verse.text}{' '}
                </span>
              ))}
            </p>
            <p className="il-source">RVR · La Biblia de la familia</p>
            <p className="il-passage-note">
              {displayedPassage.existing ? (
                <>
                  Este pasaje ya vive en Remembrall como{' '}
                  <strong>
                    {displayedPassage.existing.reference ??
                      displayedPassage.canonical}
                  </strong>
                  . No se hizo un conjunto duplicado.
                </>
              ) : (
                <>
                  ✦ Este pasaje es nuevo — no hay tarjetas existentes para{' '}
                  <strong>{displayedPassage.canonical}</strong> con ninguna
                  ortografía.
                </>
              )}
            </p>
          </>
        ) : null}
      </form>

      {problem ? <p className="il-problem" role="alert">{problem}</p> : null}

      {draft ? (
        <>
          <section className="il-summary" aria-label="Resumen del conjunto">
            <p className="il-count">
              {plural(active.length, 'tarjeta', 'tarjetas')} · {plural(kinds, 'tipo', 'tipos')}
            </p>
            <p className="il-provenance">
              La Escritura es palabra por palabra de la Biblia de la familia — los modelos solo
              escribieron las preguntas y la imagen.
            </p>
            <button
              className="il-ground-action"
              type="button"
              disabled={busy || phase === 'approved'}
              onClick={onRegenerate}
            >
              ↻ Regenerar (conserva tus ediciones)
            </button>
          </section>

          {GROUPS.map((definition) => {
            const group = groupedByLabel.get(definition.label);
            if (!group) {
              if (
                definition.kinds.includes('illumination') &&
                draft.payload.art_status !== 'ok'
              ) {
                return (
                  <div key={definition.label}>
                    <MissingSection
                      label={definition.label}
                      message={artNote(draft)}
                      action="↻ pintar otra vez"
                      disabled={busy || phase === 'approved'}
                      onAction={() => onRepaint(draft.payload.image_model)}
                    />
                    {paintPromptField}
                  </div>
                );
              }
              if (
                definition.kinds.includes('question') &&
                draft.payload.question_status !== 'ok'
              ) {
                return (
                  <MissingSection
                    key={definition.label}
                    label={definition.label}
                    message={questionNote(draft)}
                  />
                );
              }
              return null;
            }
            return (
              <section className="il-group" key={group.label}>
                <div className="il-kindhead">
                  <h2>{group.label}</h2>
                  <span>
                    · {group.components.length} · {group.note}
                  </span>
                </div>
                <div className="il-grid">
                  {group.components.map((component) => (
                    <IlluminatorCard
                      key={component.id}
                      component={component}
                      draft={draft}
                      editing={editingId === component.id}
                      editPrompt={editPrompt}
                      editAnswer={editAnswer}
                      busy={busy || phase === 'approved'}
                      onEdit={onEdit}
                      onEditPrompt={onEditPrompt}
                      onEditAnswer={onEditAnswer}
                      onSaveEdit={onSaveEdit}
                      onCancelEdit={onCancelEdit}
                      onToggleAside={onToggleAside}
                      onRepaint={onRepaint}
                      paintPromptField={
                        component.kind === 'illumination'
                          ? paintPromptField
                          : null
                      }
                    />
                  ))}
                </div>
                {group.kinds.includes('illumination') &&
                draft.payload.art_status !== 'ok' ? (
                  <p className="il-honest-note">{artNote(draft)}</p>
                ) : null}
                {group.kinds.includes('question') &&
                draft.payload.question_status !== 'ok' ? (
                  <p className="il-honest-note">{questionNote(draft)}</p>
                ) : null}
              </section>
            );
          })}

          <section className="card il-approval">
            <p className="il-cap">¿Quién aprende este pasaje?</p>
            <div className="il-learners">
              {draft.payload.learners.map((learner) => (
                <span className="il-learner-choice" key={learner.id}>
                  <button
                    className={`il-learner${
                      learner.checked ? ' on' : ''
                    }${learner.member ? '' : ' il-learner-nonmember'}`}
                    type="button"
                    aria-pressed={learner.checked}
                    aria-label={
                      learner.member
                        ? learner.name
                        : `${learner.name}. Aún no estudia este mazo — se une desde su propio estante, no aquí`
                    }
                    disabled={!learner.member || busy || phase === 'approved'}
                    onClick={() => onToggleLearner(learner.id, !learner.checked)}
                  >
                    <span aria-hidden="true">{learner.glyph}</span>{' '}
                    {learner.name}{learner.checked ? ' ✓' : ''}
                  </button>
                  {!learner.member ? (
                    <small className="il-learner-note">
                      Aún no estudia este mazo — se une desde su propio estante,
                      no aquí
                    </small>
                  ) : null}
                </span>
              ))}
            </div>
            <div className="il-approve-row">
              <button
                className="il-primary btn"
                type="button"
                disabled={
                  busy ||
                  phase === 'approved' ||
                  active.length === 0 ||
                  checked.length === 0
                }
                onClick={onApprove}
              >
                {phase === 'approving'
                  ? 'Enviando al mazo familiar…'
                  : approved
                    ? `Aprobadas ${plural(approved.cards, 'tarjeta', 'tarjetas')}`
                    : `Aprobar ${plural(active.length, 'tarjeta', 'tarjetas')} → mazo familiar`}
              </button>
              {onKeepDraft && !approved ? (
                <button
                  className="il-card-action"
                  type="button"
                  disabled={busy}
                  onClick={onKeepDraft}
                >
                  Conservar como borrador
                </button>
              ) : null}
            </div>
            <p className="il-approval-note">
              {approved
                ? `${plural(approved.cards, 'tarjeta', 'tarjetas')} ${
                    approved.cards === 1 ? 'está' : 'están'
                  } ahora en el mazo familiar para ${plural(
                    approved.learners.length,
                    'niño',
                    'niños',
                  )}.`
                : 'Nada toca el horario de nadie hasta que apruebes.'}
            </p>
          </section>
        </>
      ) : null}
    </div>
  );
}

function MissingSection({
  label,
  message,
  action,
  disabled,
  onAction,
}: {
  label: string;
  message: string;
  action?: string;
  disabled?: boolean;
  onAction?: () => void;
}) {
  return (
    <section className="il-group">
      <div className="il-kindhead">
        <h2>{label}</h2>
      </div>
      <div className="card il-missing-card">
        <p className="il-honest-note">{message}</p>
        {action && onAction ? (
          <button
            className="il-card-action"
            type="button"
            disabled={disabled}
            onClick={onAction}
          >
            {action}
          </button>
        ) : null}
      </div>
    </section>
  );
}

function IlluminatorCard({
  component,
  draft,
  editing,
  editPrompt,
  editAnswer,
  busy,
  onEdit,
  onEditPrompt,
  onEditAnswer,
  onSaveEdit,
  onCancelEdit,
  onToggleAside,
  onRepaint,
  paintPromptField,
}: {
  component: IlluminatorComponent;
  draft: IlluminatorDraft;
  editing: boolean;
  editPrompt: string;
  editAnswer: string;
  busy: boolean;
  onEdit: (component: IlluminatorComponent) => void;
  onEditPrompt: (value: string) => void;
  onEditAnswer: (value: string) => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
  onToggleAside: (component: IlluminatorComponent) => void;
  onRepaint: (model: AiImageModel) => void;
  paintPromptField?: ReactNode;
}) {
  return (
    <article
      className={`il-card${component.set_aside ? ' il-card-aside' : ''}${
        editing ? ' il-card-editing' : ''
      }`}
    >
      <p className="il-card-kind">{componentLabel(component)}</p>

      {editing ? (
        <>
          <label className="il-edit-label">
            Pregunta
            <textarea
              className="il-editbox"
              name="question-prompt"
              rows={3}
              value={editPrompt}
              onChange={(event) => onEditPrompt(event.target.value)}
            />
          </label>
          <label className="il-edit-label">
            Respuesta
            <textarea
              className="il-editbox"
              name="question-answer"
              rows={3}
              value={editAnswer}
              onChange={(event) => onEditAnswer(event.target.value)}
            />
          </label>
        </>
      ) : component.kind === 'illumination' &&
        draft.payload.illustration_media_id ? (
        <div className="il-plate">
          <img
            src={`/api/media/${draft.payload.illustration_media_id}`}
            alt={`Iluminación de ${draft.reference}`}
          />
          <p>{component.prompt}</p>
        </div>
      ) : component.kind === 'scramble' ? (
        <div className="il-slips">
          {component.prompt
            .split('\n')
            .map((line) => line.replace(/^—\s*/, '').trim())
            .filter(Boolean)
            .map((line) => (
              <span className="il-slip" key={line}>{line}</span>
            ))}
        </div>
      ) : (
        <>
          <p className="il-card-front">{component.prompt}</p>
          <p className="il-card-back">{component.answer}</p>
        </>
      )}

      <div className="il-card-actions">
        {editing ? (
          <>
            <button
              className="il-card-action il-save"
              type="button"
              disabled={busy || !editPrompt.trim() || !editAnswer.trim()}
              onClick={onSaveEdit}
            >
              Guardar
            </button>
            <button
              className="il-card-action"
              type="button"
              disabled={busy}
              onClick={onCancelEdit}
            >
              Cancelar
            </button>
          </>
        ) : component.set_aside ? (
          <button
            className="il-card-action"
            type="button"
            disabled={busy}
            onClick={() => onToggleAside(component)}
          >
            ↩ restaurar
          </button>
        ) : (
          <>
            {component.kind === 'question' ? (
              <button
                className="il-card-action"
                type="button"
                disabled={busy}
                onClick={() => onEdit(component)}
              >
                ✎ editar
              </button>
            ) : null}
            {component.kind === 'illumination' ? (
              <>
                {paintPromptField}
                <button
                  className="il-card-action"
                  type="button"
                  disabled={busy}
                  onClick={() => onRepaint(draft.payload.image_model)}
                >
                  ↻ pintar otra vez
                </button>
              </>
            ) : null}
            <button
              className="il-card-action il-warn"
              type="button"
              disabled={busy}
              onClick={() => onToggleAside(component)}
            >
              ✕ apartar
            </button>
          </>
        )}
      </div>
    </article>
  );
}

function componentLabel(component: IlluminatorComponent): string {
  if (component.template === 'ref2text') return 'Referencia → palabras';
  if (component.template === 'text2ref') return 'Palabras → referencia';
  if (component.kind === 'ladder') {
    return `Peldaño ${component.template.split(':')[1] ?? ''}`.trim();
  }
  if (component.kind === 'first-letters') {
    return `Primeras letras · v${component.template.split(':')[1] ?? ''}`;
  }
  if (component.kind === 'chain') {
    return `Cadena · v${component.template.split(':')[1] ?? ''}`;
  }
  if (component.kind === 'scramble') {
    return `Mezcla · v${component.template.split(':')[1] ?? ''}`;
  }
  if (component.kind === 'illumination') return 'Iluminación → recita';
  return component.edited ? 'Pregunta · editada' : 'Pregunta';
}

function questionNote(draft: IlluminatorDraft): string {
  return draft.payload.question_status === 'unavailable' ||
    draft.payload.question_status === 'declined'
    ? 'El escritor de preguntas no estuvo disponible hoy. Las tarjetas de Escritura siguen listas.'
    : 'Las preguntas no volvieron bien. Las tarjetas de Escritura siguen listas.';
}

function artNote(draft: IlluminatorDraft): string {
  if (draft.payload.illustration_media_id) {
    return 'La pintura nueva no pegó. Se conservó la lámina que ya estaba en la página.';
  }
  if (draft.payload.art_status === 'cap') {
    return 'Ya pintaste suficiente por hoy. Este conjunto aún se puede aprobar sin una iluminación.';
  }
  return draft.payload.art_status === 'unavailable' ||
    draft.payload.art_status === 'declined'
    ? 'Las pinturas no están disponibles hoy. Este conjunto aún se puede aprobar sin una iluminación.'
    : 'La pintura no pegó. Este conjunto aún se puede aprobar sin una iluminación.';
}

function problemMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}
