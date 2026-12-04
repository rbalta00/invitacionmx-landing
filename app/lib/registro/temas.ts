// Catálogo de temas por evento para el registro (/registro).
//
// Copia del arreglo `temas` de administradorinvitamx/src/data.ts (fecha 2026-12-03).
// El Generador NO restringe temas por evento: los mismos 15 temas aplican a los 8 eventos
// (lo que cambia por evento son fondos y fotos, no los temas).
// Mantener sincronizado con administradorinvitamx/src/data.ts: si cambia ahí, cambiar aquí.
// No inventar ids ni nombres: copiar tal cual id y nombre del generador.
import type { EventoClave } from './eventos';

export interface TemaRegistro {
  /** id del tema tal como lo guarda el generador en `tema_elegido`. */
  id: string;
  nombre: string;
}

const TEMAS_GENERADOR: readonly TemaRegistro[] = [
  { id: 'dorado-clasico', nombre: 'Dorado Clásico ✨' },
  { id: 'mariposas', nombre: 'Vuelo de Mariposas 🦋' },
  { id: 'floral-acuarela', nombre: 'Floral Acuarela 🌸' },
  { id: 'celestial', nombre: 'Místico Celestial 🌙 (Noche)' },
  { id: 'botanico', nombre: 'Eucalipto Botánico 🌿' },
  { id: 'glam-rose', nombre: 'Glam Rose Oro 💖' },
  { id: 'boho-chic', nombre: 'Rustique Boho Chic 🌾' },
  { id: 'princesa-elegante', nombre: 'Princesa Elegante 👑 (Gala)' },
  { id: 'marmol-oro', nombre: 'Mármol & Oro ✨' },
  { id: 'neon', nombre: 'Cyber Neón ⚡' },
  { id: 'coquette-pink', nombre: 'XV Coquette Listones Rose 🎀' },
  { id: 'coquette-luxe', nombre: 'XV Coquette Luxe 💎 (Elegancia & Oro)' },
  { id: 'aurora-boreal', nombre: 'Aurora Boreal 🌌 (Luces Nórdicas)' },
  { id: 'vino-elegante', nombre: 'Vino Elegante 🍷 (Clásico)' },
  { id: 'personalizado', nombre: 'Personalizado 🎨 (A Medida)' },
];

export const TEMAS_POR_EVENTO: Record<EventoClave, readonly TemaRegistro[]> = {
  xv: TEMAS_GENERADOR,
  boda: TEMAS_GENERADOR,
  cumpleanos: TEMAS_GENERADOR,
  bautizo: TEMAS_GENERADOR,
  'primera-comunion': TEMAS_GENERADOR,
  graduacion: TEMAS_GENERADOR,
  'baby-shower': TEMAS_GENERADOR,
  aniversario: TEMAS_GENERADOR,
};

export function temaValido(evento: EventoClave, temaId: string): boolean {
  return TEMAS_POR_EVENTO[evento].some((t) => t.id === temaId);
}
