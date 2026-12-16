/**
 * Family-portal strings (non-wall client). One `[en, es-MX]` pair per key keeps
 * both languages side by side; `messages.ts` mounts the two derived trees as
 * `portal.*`. Spanish is warm Mexican Spanish, tú form.
 */

type Pair = readonly [en: string, es: string];
type Tree = { readonly [key: string]: Pair | Tree };
type Mapped<T> = { [K in keyof T]: T[K] extends Pair ? string : Mapped<T[K]> };

function pick(tree: Tree, index: 0 | 1): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(tree)) {
    out[key] = Array.isArray(value) ? (value as Pair)[index] : pick(value as Tree, index);
  }
  return out;
}

const tree = {
  // App shell / mobile More sheet (also see nav.* and common.*)
  signOut: ['Sign out', 'Salir'],
  signOutFailed: ["The Burrow couldn't sign you out. You're still signed in.", 'No se pudo cerrar la sesión. Sigues dentro.'],
  forKeepers: ['For the Keepers', 'Para los guardianes'],
  more: ['More', 'Más'],
  closeMore: ['Close the More menu', 'Cerrar el menú Más'],
  swipeCloseMore: ['Swipe down or tap to close the More menu', 'Desliza hacia abajo o toca para cerrar Más'],
  everyPlace: ['Every place in The Burrow', 'Todos los rincones de La Madriguera'],
  allAround: ['All around The Burrow', 'Por toda La Madriguera'],
  ui: {
    reload: ['Reload', 'Recargar'],
    aWhileAgo: ['a little while ago', 'hace un rato'],
    earlierFailed: [
      "The Burrow can't be reached right now. This is an earlier copy from {when}.",
      'No se puede alcanzar La Madriguera ahora. Esta es una copia anterior de las {when}',
    ],
    earlierSlow: [
      'Still checking with the Burrow. This is an earlier copy from {when}.',
      'Todavía estamos consultando La Madriguera. Esta es una copia anterior de las {when}',
    ],
  },
  signIn: {
    sub: ['sign in', 'iniciar sesión'],
    username: ['Username', 'Usuario'],
    usernameHint: ['first.last', 'nombre.apellido'],
    password: ['Password', 'Contraseña'],
    passwordHint: ['password', 'contraseña'],
    failed: ['that did not work', 'eso no funcionó'],
  },
  home: {
    notSure: ['Not sure right now', 'No estamos seguros por ahora'],
    allDone: ['All done for today.', 'Todo listo por hoy.'],
    allClear: ['All clear.', 'Todo despejado.'],
    nothingWaiting: ['There is nothing waiting for you right now.', 'No tienes nada pendiente por ahora.'],
    thisEvening: ['This evening', 'Esta noche'],
    notDoneYet: ['not done yet', 'aún sin terminar'],
    nDone: ['{n} done', '{n} listas'],
    nToGo: ['{n} to go', 'faltan {n}'],
    yoursToday: ['Yours today', 'Lo tuyo de hoy'],
    forKeepers: ['For the Keepers', 'Para los Guardianes'],
    readTogether: ['Read together today', 'Lectura juntos hoy'],
    read: ['read', 'leído'],
    notYet: ['not yet', 'todavía no'],
    sealMeans: ['a seal means read today’s reading', 'un sello significa que ya leyó la lectura de hoy'],
  },
  plan: {
    readTitle: ['Read {display}', 'Lee {display}'],
    todaysReading: ["Today's reading", 'La lectura de hoy'],
    readingMeta: ['{plan} · day {day} of {of}', '{plan} · día {day} de {of}'],
    beginReading: ['Begin reading', 'Empezar a leer'],
    othersReadOne: ['{names} has read it today.', '{names} ya lo leyó hoy.'],
    othersReadMany: ['{names} have read it today.', '{names} ya lo leyeron hoy.'],
    letterWaiting: ['A letter is waiting for you', 'Tienes una carta esperándote'],
    lettersWaiting: ['{n} letters are waiting for you', 'Tienes {n} cartas esperándote'],
    inOwlery: ['in the Owlery', 'en el Owlery'],
    openLetter: ['Open your letter', 'Abrir tu carta'],
    openLetters: ['Open your letters', 'Abrir tus cartas'],
    versesInAnki: ['Your verses in Anki', 'Tus versículos en Anki'],
    movingToAnki: ['Moving to Anki', 'Pasando a Anki'],
    ankiNotConnected: ['Anki is not connected', 'Anki no está conectado'],
    ankiWaiting: ['{n} waiting in Anki', '{n} esperando en Anki'],
    openRemembrall: ['Open the Remembrall', 'Abrir el Remembrall'],
    yourVerses: ['Your verses', 'Tus versículos'],
    waiting: ['{n} waiting', '{n} esperando'],
    waitingDecks: ['{n} waiting · {decks}', '{n} esperando · {decks}'],
    chooseStudy: ['Choose what to study', 'Elegir qué estudiar'],
    begin: ['Begin', 'Empezar'],
    reviewed: ['{n} reviewed', '{n} repasados'],
    copywork: ['Copywork', 'Copia'],
    copyworkOne: ['{reference} · {done} of {times}', '{reference} · {done} de {times}'],
    copyworkMany: ['{passages} · {done} of {times}', '{passages} · {done} de {times}'],
    time: ['time', 'vez'],
    times: ['times', 'veces'],
    passage: ['passage', 'pasaje'],
    passages: ['passages', 'pasajes'],
    openQuill: ['Open the Quill', 'Abrir la Pluma'],
    narration: ['Narration', 'Narración'],
    narrationMeta: ['Tell back what you read', 'Cuenta lo que leíste'],
    goNarrate: ['Go narrate', 'Ve a narrar'],
    aNarration: ['A narration', 'Una narración'],
    prayToday: ['Pray today', 'Ora hoy'],
    prayerLeft: ['{n} left · about five minutes', 'Faltan {n} · unos cinco minutos'],
    openPrayerCards: ['Open today’s cards', 'Abrir las tarjetas de hoy'],
    prayersDone: ['Today’s prayers are done.', 'Las oraciones de hoy están listas.'],
    dailyBread: ['The Daily Bread', 'El Pan Diario'],
    dailyBreadMeta: ['Nothing is on the table · set a plan out', 'No hay nada en la mesa · prepara un plan'],
    setPlanOut: ['Set a plan out', 'Preparar un plan'],
    school: ['School', 'Escuela'],
    gradeBack: [
      '{name}’s narration came back {grade}. Have a look',
      'La narración de {name} regresó con {grade}. Échale un vistazo',
    ],
    openSchoolDesk: ['Open the School desk', 'Abrir el escritorio de la escuela'],
    groceryMeta: ['{things} on the list, ready to order', '{things} en la lista, listas para pedir'],
    openList: ['Open the list', 'Abrir la lista'],
    tellyOn: ['The Telly is on', 'La tele está encendida'],
    openTellyDesk: ['Open the Telly desk', 'Abrir el escritorio de la tele'],
    openGringotts: ['Open Gringotts', 'Abrir Gringotts'],
    asksWaitingOne: ['{n} ask waiting in the shop', '{n} petición esperando en la tienda'],
    asksWaitingMany: ['{n} asks waiting in the shop', '{n} peticiones esperando en la tienda'],
    answerAsks: ['Answer asks', 'Responder peticiones'],
    waitingNumbers: ["Waiting for {month}'s numbers", 'Esperando los números de {month}'],
    waitingFirstSync: ['Waiting for the first sync', 'Esperando la primera sincronización'],
    soFar: ['{spent} so far', '{spent} hasta ahora'],
    onPace: ['on pace', 'al ritmo'],
    overBy: ['over by {amount}', 'excedido por {amount}'],
    atBudget: ['at the budget', 'justo en el presupuesto'],
    aheadOfPace: ['ahead of pace · {amount} left', 'mejor que el ritmo · quedan {amount}'],
    mayBeStale: ['may be stale', 'puede estar desactualizado'],
    doneReading: ['your reading', 'tu lectura'],
    doneVerses: ['your verses', 'tus versículos'],
    doneNarration: ['your narration', 'tu narración'],
    donePrayers: ['today’s prayers', 'las oraciones de hoy'],
  },
} as const satisfies Tree;

export type PortalMessages = Mapped<typeof tree>;
export const portalEn = pick(tree, 0) as PortalMessages;
export const portalEs = pick(tree, 1) as PortalMessages;
