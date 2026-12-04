// Código corto de la invitación: slug del nombre + "-" + 4 caracteres aleatorios [a-z0-9].
// Se guarda en datos_completos.codigoCorto; el link del formulario es /datos/<codigo>.
import { randomInt } from 'crypto';

const ALFABETO = 'abcdefghijklmnopqrstuvwxyz0123456789';

export function slugNombre(nombre: string): string {
  const slug = nombre
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
    .replace(/-+$/g, '');
  return slug || 'invitacion';
}

export function sufijoAleatorio(): string {
  let s = '';
  for (let i = 0; i < 4; i++) s += ALFABETO[randomInt(ALFABETO.length)];
  return s;
}

export function generarCodigoBase(nombre: string): string {
  return `${slugNombre(nombre)}-${sufijoAleatorio()}`;
}
