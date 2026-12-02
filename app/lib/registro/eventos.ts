// Claves de evento del Generador (administradorinvitamx). Deben coincidir exactamente con las
// del parámetro ?evento= de /registro. Ver también app/lib/registro/temas.ts.
export const EVENTOS = [
  { clave: 'xv', nombre: 'XV años' },
  { clave: 'boda', nombre: 'Boda' },
  { clave: 'cumpleanos', nombre: 'Cumpleaños' },
  { clave: 'bautizo', nombre: 'Bautizo' },
  { clave: 'primera-comunion', nombre: 'Primera comunión' },
  { clave: 'graduacion', nombre: 'Graduación' },
  { clave: 'baby-shower', nombre: 'Baby shower' },
  { clave: 'aniversario', nombre: 'Aniversario' },
] as const;

export type EventoClave = (typeof EVENTOS)[number]['clave'];

export function esEventoClave(v: unknown): v is EventoClave {
  return typeof v === 'string' && EVENTOS.some((e) => e.clave === v);
}

export function nombreEvento(clave: EventoClave): string {
  return EVENTOS.find((e) => e.clave === clave)!.nombre;
}

/** Paquetes con llave interna de la base (`paquete`) y precio base (`precio_total`). */
export const PAQUETES = [
  { llave: 'basico', nombre: 'Básico', precio: 299 },
  { llave: 'premium', nombre: 'Estándar', precio: 499 },
  { llave: 'deluxe', nombre: 'Premium', precio: 799 },
] as const;

export type PaqueteLlave = (typeof PAQUETES)[number]['llave'];

export function esPaqueteLlave(v: unknown): v is PaqueteLlave {
  return typeof v === 'string' && PAQUETES.some((p) => p.llave === v);
}
