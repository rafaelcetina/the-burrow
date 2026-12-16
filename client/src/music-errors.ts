const messages = {
  rooms: 'No se pudieron revisar los cuartos. Revisa la conexión de la casa.',
  browse: 'No se pudieron cargar favoritos y listas guardadas. Intenta de nuevo en un momento.',
  queue: 'No se pudo revisar lo siguiente. Revisa la conexión de la casa.',
  search: 'La búsqueda en Spotify no terminó. Intenta de nuevo en un momento.',
  collection: 'No se pudieron cargar las canciones de esta colección. Intenta de nuevo en un momento.',
  command: 'La música no pudo completar ese comando en el bocina. Revisa los cuartos antes de intentar otra vez.',
  heart: 'No se pudo guardar tu favorito. Intenta de nuevo en un momento.',
  target: 'No se pudo elegir ese cuarto. Revisa la conexión de la casa.',
  keeper: 'No se pudieron cargar o guardar los bocinas del hogar. Intenta de nuevo en un momento.',
};
/** Only the Music API boundary constructs these after applying its response policy. */
export class MusicRequestError extends Error {}
export function musicFailure(context: keyof typeof messages, error?: unknown) {
  return error instanceof MusicRequestError ? error.message : messages[context];
}