/**
 * Shared Mexican Spanish UI words used by both the portal/wall client and the
 * server (voice replies, countdown labels, nav). Keep brand/module names
 * consistent with the decisions in this file.
 *
 * Brand decisions (es-MX fork):
 * - The Burrow — keep English brand; wall subtitle "PORTAL FAMILIAR"
 * - Remembrall, Pensieve, Owlery, Marauder's Map — keep English module brands
 * - Burrow Koin — keep English brand (family coinName overrides in config)
 * - Navidad / Mexican holiday names — Spanish
 * - Kid-facing wall copy — tú form, warm and short
 */

export const BRAND = {
  burrow: 'The Burrow',
  remembrall: 'Remembrall',
  pensieve: 'Pensieve',
  owlery: 'Owlery',
  map: "Marauder's Map",
  koin: 'Burrow Koin',
  daily: 'The Daily Burrow',
  familyPortal: 'PORTAL FAMILIAR',
} as const;

export const COMMON = {
  today: 'Hoy',
  todayBang: '¡Hoy!',
  tomorrow: 'Mañana',
  yesterday: 'Ayer',
  now: 'Ahora',
  nextUp: 'Siguiente',
  save: 'Guardar',
  cancel: 'Cancelar',
  close: 'Cerrar',
  done: 'Listo',
  delete: 'Borrar',
  edit: 'Editar',
  add: 'Agregar',
  clear: 'Limpiar',
  search: 'Buscar',
  loading: 'Cargando…',
  tryAgain: 'Intentar de nuevo',
  back: 'Atrás',
  more: 'Más',
  yes: 'Sí',
  no: 'No',
  morning: 'mañana',
  afternoon: 'tarde',
  evening: 'noche',
  goodMorning: 'Buenos días',
  goodAfternoon: 'Buenas tardes',
  goodEvening: 'Buenas noches',
} as const;

export function countdownWords(daysLeft: number): string {
  if (daysLeft <= 0) return COMMON.todayBang;
  if (daysLeft === 1) return COMMON.tomorrow;
  return `${daysLeft} días`;
}

export function greeting(hour: number): string {
  if (hour >= 5 && hour < 12) return COMMON.goodMorning;
  if (hour >= 12 && hour < 19) return COMMON.goodAfternoon;
  return COMMON.goodEvening;
}

export function birthdayOf(name: string): string {
  return `Cumpleaños de ${name}`;
}

export function daysWord(n: number): string {
  return n === 1 ? '1 día' : `${n} días`;
}
