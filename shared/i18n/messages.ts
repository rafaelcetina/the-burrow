/**
 * UI message catalogues. Keys are stable; Spanish is the house default.
 * English is kept so tests (BURROW_LANG=en) and any future switch stay cheap.
 */

import { wallUiEn, wallUiEs, type WallUiMessages } from './messages-wall.ts';

export type Messages = {
  wallUi: WallUiMessages;
  common: {
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    done: string;
    close: string;
    back: string;
    more: string;
    today: string;
    tomorrow: string;
    yesterday: string;
    loading: string;
    tryAgain: string;
    allDay: string;
    now: string;
    nextUp: string;
    happeningNow: string;
    signOut: string;
    comeIn: string;
    comingIn: string;
    openingAgain: string;
  };
  nav: {
    today: string;
    scripture: string;
    house: string;
    together: string;
    anki: string;
    tasks: string;
    letters: string;
    everyPlace: string;
    home: string;
    family: string;
    kitchenWall: string;
    keeper: string;
    calendar: string;
    map: string;
    maraudersMap: string;
    music: string;
    groceries: string;
    owlery: string;
    pensieve: string;
    remembrall: string;
    wallSettings: string;
  };
  brand: {
    /** Fallback when branding.houseName is the demo default. */
    theBurrow: string;
    /** Styled wordmark second word when house is The Burrow. */
    burrow: string;
    dailyBurrow: string;
    burrowKoin: string;
    lostHouse: string;
    neverHeard: string;
    cannotReach: string;
  };
  greet: {
    morning: string;
    afternoon: string;
    evening: string;
  };
  home: {
    upNext: string;
    doneToday: string;
    forKeepers: string;
    happyBirthdayAge: string; // Happy birthday! You are {age} today.
    youTurn: string; // You turn {age} {when}.
    turns: string; // {name} turns {age} {when}.
    whenToday: string;
    whenTomorrow: string;
    whenOnWeekday: string; // on {weekday}
    whenInDays: string; // in {n} days
    areDone: string;
    isDone: string;
  };
  wall: {
    nothingOnCalendar: string;
    notSureToday: string;
    calendarNotConnected: string;
    feedNotConnected: string; // {label} calendar is not connected
    feedPaused: string;
    feedNotSynced: string;
    feedLastChecked: string; // {label} calendar last checked {at}
    nothingOnFeeds: string; // Nothing on the {feeds} calendar today
    nThings: string; // {n} things
    oneThing: string;
    nMore: string; // +{n} more
    nMoreEarlier: string; // +{n} more ({earlier} earlier)
    nEarlier: string; // +{n} earlier
    photoOnThisDay: string;
    musicPlaying: string;
    musicPaused: string;
    musicIdle: string;
    musicOffline: string;
    musicTvAudio: string;
  };
  note: {
    saving: string;
    oneChange: string;
    nChanges: string;
    notSavedYet: string;
    keptHere: string;
    notSaved: string;
    mayNotWrite: string;
    noteFull: string;
    clearToWrite: string;
    lineNotKept: string;
    couldNotSave: string;
    saved: string;
    keptOnLift: string;
    bringBack: string;
    lastLine: string;
    nothingToUndo: string;
    undoFor10: string;
    nothingToClear: string;
    undoOneSecond: string;
    undoNSeconds: string;
  };
  countdown: {
    today: string;
    tomorrow: string;
    nDays: string;
    christmas: string;
    birthdayOf: string; // {name}'s birthday
    aBirthday: string;
  };
  tasks: {
    everyDay: string;
    everyOtherDay: string;
    everyNDays: string;
    weekdays: string;
    every: string;
    everyOther: string;
    everyNWeeksOn: string;
    everyMonth: string;
    everyNMonths: string;
    onDay: string;
    onThe: string;
    once: string;
    onceOn: string;
    until: string;
    and: string;
  };
  musicErrors: {
    rooms: string;
    browse: string;
    queue: string;
    search: string;
    collection: string;
    command: string;
    heart: string;
    target: string;
    keeper: string;
  };
  plurals: {
    day: string;
    days: string;
    thing: string;
    things: string;
    second: string;
    seconds: string;
    change: string;
    changes: string;
  };
  portal: {
    signOut: string;
    signOutFailed: string;
    forKeepers: string;
    more: string;
    closeMore: string;
    swipeCloseMore: string;
    everyPlace: string;
    allAround: string;
    signInSub: string;
    username: string;
    password: string;
    reload: string;
    thatDidNotWork: string;
  };
};

export const en: Messages = {
  wallUi: wallUiEn,
  common: {
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    done: 'Done',
    close: 'Close',
    back: 'Back',
    more: 'More',
    today: 'Today',
    tomorrow: 'Tomorrow',
    yesterday: 'Yesterday',
    loading: 'Loading…',
    tryAgain: 'Try again',
    allDay: 'All day',
    now: 'Now',
    nextUp: 'Next up',
    happeningNow: 'Happening now',
    signOut: 'Sign out',
    comeIn: 'Come in',
    comingIn: 'Coming in…',
    openingAgain: 'Opening the Burrow again…',
  },
  nav: {
    today: 'Today',
    scripture: 'Scripture & memory',
    house: 'The house',
    together: 'Together',
    anki: 'Anki',
    tasks: 'Tasks',
    letters: 'Letters',
    everyPlace: 'Every place in The Burrow',
    home: 'Home',
    family: 'Family',
    kitchenWall: 'The kitchen wall',
    keeper: 'Keeper',
    calendar: 'The Calendar',
    map: "Marauder's Map",
    maraudersMap: "The Marauder's Map",
    music: 'Music',
    groceries: 'Groceries',
    owlery: 'The Owlery',
    pensieve: 'Pensieve',
    remembrall: 'Remembrall',
    wallSettings: 'The kitchen wall',
  },
  brand: {
    theBurrow: 'The Burrow',
    burrow: 'Burrow',
    dailyBurrow: 'The Daily Burrow',
    burrowKoin: 'Burrow Koin',
    lostHouse: 'Lost the house · last heard {time}',
    neverHeard: 'Never heard from the house',
    cannotReach: "The Burrow can't be reached right now. Check the house connection.",
  },
  greet: {
    morning: 'Good morning',
    afternoon: 'Good afternoon',
    evening: 'Good evening',
  },
  home: {
    upNext: 'Up next',
    doneToday: 'Done today',
    forKeepers: 'For Keepers',
    happyBirthdayAge: 'Happy birthday! You are {age} today.',
    youTurn: 'You turn {age} {when}.',
    turns: '{name} turns {age} {when}.',
    whenToday: 'today',
    whenTomorrow: 'tomorrow',
    whenOnWeekday: 'on {weekday}',
    whenInDays: 'in {n} days',
    areDone: 'are done.',
    isDone: 'is done.',
  },
  wall: {
    nothingOnCalendar: 'Nothing on the calendar today',
    notSureToday: 'Not sure what is on today',
    calendarNotConnected: 'The calendar is not connected yet',
    feedNotConnected: '{label} calendar is not connected',
    feedPaused: '{label} calendar is paused',
    feedNotSynced: '{label} calendar has not synced yet',
    feedLastChecked: '{label} calendar last checked {at}',
    nothingOnFeeds: 'Nothing on the {feeds} calendar today',
    nThings: '{n} things',
    oneThing: '1 thing',
    nMore: '+{n} more',
    nMoreEarlier: '+{n} more ({earlier} earlier)',
    nEarlier: '+{n} earlier',
    photoOnThisDay: 'on this day',
    musicPlaying: 'Playing',
    musicPaused: 'Paused',
    musicIdle: 'Idle',
    musicOffline: 'Offline',
    musicTvAudio: 'TV audio',
  },
  note: {
    saving: 'Saving',
    oneChange: 'one change on its way',
    nChanges: '{n} changes on their way',
    notSavedYet: 'Not saved yet',
    keptHere: 'kept here, sent when the house answers',
    notSaved: 'Not saved',
    mayNotWrite: 'this screen may not write the note',
    noteFull: 'The note is full',
    clearToWrite: 'clear it to write more',
    lineNotKept: 'That line was not kept',
    couldNotSave: 'the house could not save it',
    saved: 'Saved',
    keptOnLift: 'kept when a finger lifts',
    bringBack: 'bring the note back',
    lastLine: 'the last line',
    nothingToUndo: 'nothing to undo',
    undoFor10: 'undo for 10 seconds',
    nothingToClear: 'nothing to clear',
    undoOneSecond: 'Undo for 1 more second.',
    undoNSeconds: 'Undo for {n} more seconds.',
  },
  countdown: {
    today: 'Today!',
    tomorrow: 'Tomorrow',
    nDays: '{n} days',
    christmas: 'Christmas',
    birthdayOf: "{name}'s birthday",
    aBirthday: 'A birthday',
  },
  tasks: {
    everyDay: 'every day',
    everyOtherDay: 'every other day',
    everyNDays: 'every {n} days',
    weekdays: 'weekdays',
    every: 'every',
    everyOther: 'every other',
    everyNWeeksOn: 'every {n} weeks on',
    everyMonth: 'every month',
    everyNMonths: 'every {n} months',
    onDay: 'on day {n}',
    onThe: 'on the {ordinal} {weekday}',
    once: 'once',
    onceOn: 'once on {date}',
    until: 'until',
    and: 'and',
  },
  musicErrors: {
    rooms: 'The rooms could not be checked. Check the house connection.',
    browse: 'Favorites and saved playlists could not be loaded. Try again in a moment.',
    queue: 'Up next could not be checked. Check the house connection.',
    search: 'Spotify search could not finish. Try again after a moment.',
    collection: 'The songs in this collection could not be loaded. Try again in a moment.',
    command: 'Music could not finish that speaker command. Check the rooms before trying again.',
    heart: 'Your favorite could not be saved. Try again in a moment.',
    target: 'That room could not be selected. Check the house connection.',
    keeper: 'Home speakers could not be loaded or saved. Try again in a moment.',
  },
  plurals: {
    day: 'day',
    days: 'days',
    thing: 'thing',
    things: 'things',
    second: 'second',
    seconds: 'seconds',
    change: 'change',
    changes: 'changes',
  },
  portal: {
    signOut: 'Sign out',
    signOutFailed: "The Burrow couldn't sign you out. You're still signed in.",
    forKeepers: 'For the Keepers',
    more: 'More',
    closeMore: 'Close the More menu',
    swipeCloseMore: 'Swipe down or tap to close the More menu',
    everyPlace: 'Every place in The Burrow',
    allAround: 'All around The Burrow',
    signInSub: 'sign in',
    username: 'Username',
    password: 'Password',
    reload: 'Reload',
    thatDidNotWork: 'that did not work',
  },
};

export const es: Messages = {
  wallUi: wallUiEs,
  common: {
    save: 'Guardar',
    cancel: 'Cancelar',
    delete: 'Borrar',
    edit: 'Editar',
    done: 'Listo',
    close: 'Cerrar',
    back: 'Atrás',
    more: 'Más',
    today: 'Hoy',
    tomorrow: 'Mañana',
    yesterday: 'Ayer',
    loading: 'Cargando…',
    tryAgain: 'Inténtalo de nuevo',
    allDay: 'Todo el día',
    now: 'Ahora',
    nextUp: 'Siguiente',
    happeningNow: 'En este momento',
    signOut: 'Salir',
    comeIn: 'Entra',
    comingIn: 'Entrando…',
    openingAgain: 'Abriendo La Madriguera otra vez…',
  },
  nav: {
    today: 'Hoy',
    scripture: 'Escritura y memoria',
    house: 'La casa',
    together: 'Juntos',
    anki: 'Anki',
    tasks: 'Tareas',
    letters: 'Cartas',
    everyPlace: 'Todos los rincones de La Madriguera',
    home: 'Inicio',
    family: 'Familia',
    kitchenWall: 'La pared de la cocina',
    keeper: 'Guardián',
    calendar: 'El Calendario',
    map: 'Mapa del Merodeador',
    maraudersMap: 'El Mapa del Merodeador',
    music: 'Música',
    groceries: 'Despensa',
    owlery: 'El Owlery',
    pensieve: 'Pensieve',
    remembrall: 'Remembrall',
    wallSettings: 'La pared de la cocina',
  },
  brand: {
    theBurrow: 'La Madriguera',
    burrow: 'Madriguera',
    dailyBurrow: 'El Diario de La Madriguera',
    burrowKoin: 'Burrow Koin',
    lostHouse: 'Sin la casa · última vez {time}',
    neverHeard: 'Nunca respondió la casa',
    cannotReach: 'No se puede alcanzar La Madriguera ahora. Revisa la conexión de la casa.',
  },
  greet: {
    morning: 'Buenos días',
    afternoon: 'Buenas tardes',
    evening: 'Buenas noches',
  },
  home: {
    upNext: 'Siguiente',
    doneToday: 'Hecho hoy',
    forKeepers: 'Para guardianes',
    happyBirthdayAge: '¡Feliz cumpleaños! Hoy cumples {age}.',
    youTurn: 'Cumples {age} {when}.',
    turns: '{name} cumple {age} {when}.',
    whenToday: 'hoy',
    whenTomorrow: 'mañana',
    whenOnWeekday: 'el {weekday}',
    whenInDays: 'en {n} días',
    areDone: 'están listos.',
    isDone: 'está listo.',
  },
  wall: {
    nothingOnCalendar: 'Nada en el calendario hoy',
    notSureToday: 'No sabemos qué hay hoy',
    calendarNotConnected: 'El calendario aún no está conectado',
    feedNotConnected: 'El calendario de {label} no está conectado',
    feedPaused: 'El calendario de {label} está en pausa',
    feedNotSynced: 'El calendario de {label} aún no se sincronizó',
    feedLastChecked: 'El calendario de {label} se revisó a las {at}',
    nothingOnFeeds: 'Nada en el calendario de {feeds} hoy',
    nThings: '{n} cosas',
    oneThing: '1 cosa',
    nMore: '+{n} más',
    nMoreEarlier: '+{n} más ({earlier} de antes)',
    nEarlier: '+{n} de antes',
    photoOnThisDay: 'un día como hoy',
    musicPlaying: 'Sonando',
    musicPaused: 'En pausa',
    musicIdle: 'En silencio',
    musicOffline: 'Sin conexión',
    musicTvAudio: 'Audio de la tele',
  },
  note: {
    saving: 'Guardando',
    oneChange: 'un cambio en camino',
    nChanges: '{n} cambios en camino',
    notSavedYet: 'Aún no se guardó',
    keptHere: 'aquí se queda, se envía cuando responda la casa',
    notSaved: 'No guardado',
    mayNotWrite: 'esta pantalla quizá no pueda escribir la nota',
    noteFull: 'La nota está llena',
    clearToWrite: 'bórrala para escribir más',
    lineNotKept: 'Esa línea no se guardó',
    couldNotSave: 'la casa no pudo guardarla',
    saved: 'Guardado',
    keptOnLift: 'se guarda al levantar el dedo',
    bringBack: 'traer la nota de vuelta',
    lastLine: 'la última línea',
    nothingToUndo: 'nada que deshacer',
    undoFor10: 'deshacer por 10 segundos',
    nothingToClear: 'nada que borrar',
    undoOneSecond: 'Deshacer por 1 segundo más.',
    undoNSeconds: 'Deshacer por {n} segundos más.',
  },
  countdown: {
    today: '¡Hoy!',
    tomorrow: 'Mañana',
    nDays: '{n} días',
    christmas: 'Navidad',
    birthdayOf: 'Cumpleaños de {name}',
    aBirthday: 'Un cumpleaños',
  },
  tasks: {
    everyDay: 'todos los días',
    everyOtherDay: 'cada dos días',
    everyNDays: 'cada {n} días',
    weekdays: 'días de semana',
    every: 'cada',
    everyOther: 'cada dos',
    everyNWeeksOn: 'cada {n} semanas el',
    everyMonth: 'cada mes',
    everyNMonths: 'cada {n} meses',
    onDay: 'el día {n}',
    onThe: 'el {ordinal} {weekday}',
    once: 'una vez',
    onceOn: 'una vez el {date}',
    until: 'hasta',
    and: 'y',
  },
  musicErrors: {
    rooms: 'No se pudieron revisar las habitaciones. Revisa la conexión de la casa.',
    browse: 'No se pudieron cargar favoritos ni listas. Inténtalo en un momento.',
    queue: 'No se pudo revisar lo que sigue. Revisa la conexión de la casa.',
    search: 'La búsqueda de Spotify no terminó. Inténtalo en un momento.',
    collection: 'No se pudieron cargar las canciones de esta colección. Inténtalo en un momento.',
    command: 'La música no pudo terminar ese comando. Revisa las habitaciones e inténtalo de nuevo.',
    heart: 'No se pudo guardar tu favorito. Inténtalo en un momento.',
    target: 'No se pudo elegir esa habitación. Revisa la conexión de la casa.',
    keeper: 'No se pudieron cargar ni guardar las bocinas de casa. Inténtalo en un momento.',
  },
  plurals: {
    day: 'día',
    days: 'días',
    thing: 'cosa',
    things: 'cosas',
    second: 'segundo',
    seconds: 'segundos',
    change: 'cambio',
    changes: 'cambios',
  },
  portal: {
    signOut: 'Salir',
    signOutFailed: 'No se pudo cerrar la sesión. Sigues dentro.',
    forKeepers: 'Para los guardianes',
    more: 'Más',
    closeMore: 'Cerrar el menú Más',
    swipeCloseMore: 'Desliza hacia abajo o toca para cerrar Más',
    everyPlace: 'Todos los rincones de La Madriguera',
    allAround: 'Por toda La Madriguera',
    signInSub: 'entrar',
    username: 'Usuario',
    password: 'Contraseña',
    reload: 'Recargar',
    thatDidNotWork: 'eso no funcionó',
  },
};
