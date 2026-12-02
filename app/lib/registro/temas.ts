// Catálogo de temas por evento para el registro (/registro).
//
// PENDIENTE: la lista real vive en administradorinvitamx/src/data.ts (fuente del catálogo en vivo
// que carga la landing). Hasta que se copie aquí, cada evento queda sin temas y el registro
// NO se puede enviar (la API rechaza cualquier tema que no esté en esta lista).
// No inventar ids ni nombres: copiar tal cual id y nombre del generador.
import type { EventoClave } from './eventos';

export interface TemaRegistro {
  /** id del tema tal como lo guarda el generador en `tema_elegido`. */
  id: string;
  nombre: string;
}

export const TEMAS_POR_EVENTO: Record<EventoClave, readonly TemaRegistro[]> = {
  xv: [],
  boda: [],
  cumpleanos: [],
  bautizo: [],
  'primera-comunion': [],
  graduacion: [],
  'baby-shower': [],
  aniversario: [],
};

export function temaValido(evento: EventoClave, temaId: string): boolean {
  return TEMAS_POR_EVENTO[evento].some((t) => t.id === temaId);
}
