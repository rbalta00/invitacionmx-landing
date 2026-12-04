// Configuración de Supabase SOLO para el alta de /api/registro (servidor).
//
// Regla:
// - Si existen SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY, se usan (igual que cobro).
// - Si faltan, se usa el proyecto público "invita" con la llave anon. La llave anon es PÚBLICA
//   por diseño: el Generador (invitaciones.invitamx.app) la envía a cualquier navegador, y la
//   tabla `invitaciones` la permite para insertar/leer. No es un secreto y puede vivir en el código.
//   Opcionalmente se puede sobreescribir con SUPABASE_ANON_KEY.
//
// Esta configuración NO la usa el cobro ni el webhook de Mercado Pago: esas rutas siguen
// exigiendo sbConfig() (app/lib/cobro/supabase.ts) con la llave de servicio.

export interface SbRegistroConfig {
  url: string;
  key: string;
}

/** URL pública del proyecto Supabase "invita" (ref ahwcilcejffgddeeuiux). */
export const SUPABASE_PUBLIC_URL = 'https://ahwcilcejffgddeeuiux.supabase.co';

/** Llave anon pública del proyecto "invita" (role: anon). Pública por diseño. */
export const SUPABASE_PUBLIC_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFod2NpbGNlamZmZ2RkZWV1aXV4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE5OTM4MzMsImV4cCI6MjA5NzU2OTgzM30.evHNSbsbrPUwURKMnwrxfTOE0RGPlsSZcUe2SYE-qHM';

export function sbConfigRegistro(): SbRegistroConfig {
  const url = process.env.SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (url && serviceKey) {
    return { url: url.replace(/\/+$/, ''), key: serviceKey };
  }
  const anonKey = process.env.SUPABASE_ANON_KEY?.trim() || SUPABASE_PUBLIC_ANON_KEY;
  return { url: SUPABASE_PUBLIC_URL, key: anonKey };
}
