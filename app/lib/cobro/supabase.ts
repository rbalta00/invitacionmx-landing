// Acceso mínimo a Supabase vía PostgREST (solo servidor), con la llave de servicio.
// No añade dependencias: usa fetch. La llave nunca se loguea ni se devuelve al cliente.
import { requireEnv } from './config';

export interface InvitacionCobro {
  id: string;
  paquete: unknown;
  precio_total: number | string | null;
  precio_pagado: number | string | null;
  estado: string | null;
}

interface SbConfig {
  url: string;
  key: string;
}

export function sbConfig(): SbConfig {
  return {
    url: requireEnv('SUPABASE_URL').replace(/\/+$/, ''),
    key: requireEnv('SUPABASE_SERVICE_ROLE_KEY'),
  };
}

export class SupabaseError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
    this.name = 'SupabaseError';
  }
}

export async function sbFetch(
  cfg: SbConfig,
  path: string,
  init: RequestInit & { prefer?: string } = {},
): Promise<unknown> {
  const { prefer, ...rest } = init;
  let res: Response;
  try {
    res = await fetch(`${cfg.url}/rest/v1/${path}`, {
      ...rest,
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        'Content-Type': 'application/json',
        ...(prefer ? { Prefer: prefer } : {}),
      },
      signal: AbortSignal.timeout(10_000),
      cache: 'no-store',
    });
  } catch {
    throw new SupabaseError('No se pudo conectar con Supabase.');
  }
  if (!res.ok) {
    throw new SupabaseError(`Supabase respondió ${res.status}.`, res.status);
  }
  if (res.status === 204) return null;
  return res.json().catch(() => null);
}

/**
 * Lee una invitación por id (solo lectura). Devuelve null si no existe.
 * `paquete` no es columna de `invitaciones`: se toma de datos_completos.paquete.
 */
export async function obtenerInvitacion(invitacionId: string): Promise<InvitacionCobro | null> {
  const cfg = sbConfig();
  const q = new URLSearchParams({
    select: 'id,datos_completos,precio_total,precio_pagado,estado',
    id: `eq.${invitacionId}`,
    limit: '1',
  });
  const rows = (await sbFetch(cfg, `invitaciones?${q.toString()}`)) as Array<
    Omit<InvitacionCobro, 'paquete'> & { datos_completos: { paquete?: unknown } | null }
  > | null;
  const row = rows?.[0];
  if (!row) return null;
  const { datos_completos, ...resto } = row;
  return { ...resto, paquete: datos_completos?.paquete ?? null };
}

/** ¿Ya existe un abono registrado para este pago de Mercado Pago? (idempotencia) */
export async function existeAbonoParaNota(nota: string): Promise<boolean> {
  const cfg = sbConfig();
  const q = new URLSearchParams({ select: 'id', nota: `eq.${nota}`, limit: '1' });
  const rows = (await sbFetch(cfg, `abonos?${q.toString()}`)) as Array<{ id: unknown }> | null;
  return Array.isArray(rows) && rows.length > 0;
}

/** Inserta un abono. Devuelve su id si la base lo regresa. */
export async function insertarAbono(row: {
  invitacion_id: string;
  monto: number;
  nota: string;
}): Promise<{ id: unknown } | null> {
  const cfg = sbConfig();
  const rows = (await sbFetch(cfg, 'abonos', {
    method: 'POST',
    body: JSON.stringify(row),
    prefer: 'return=representation',
  })) as Array<{ id: unknown }> | null;
  return rows?.[0] ?? null;
}

/** Borra abonos por id (compensación si falla la actualización de la invitación). */
export async function eliminarAbono(abonoId: unknown): Promise<void> {
  const cfg = sbConfig();
  const q = new URLSearchParams({ id: `eq.${String(abonoId)}` });
  await sbFetch(cfg, `abonos?${q.toString()}`, { method: 'DELETE' });
}

/**
 * Actualiza precio_pagado (y opcionalmente `estado`) SOLO si el valor actual sigue siendo
 * `precioPagadoEsperado`. Es un control optimista: si otro proceso lo cambió, devuelve false
 * y no se sobrescribe nada.
 */
export async function actualizarPagadoSiNoCambio(params: {
  invitacionId: string;
  precioPagadoEsperado: number | null;
  nuevoPrecioPagado: number;
  nuevoEstado?: string;
}): Promise<boolean> {
  const cfg = sbConfig();
  const q = new URLSearchParams({ id: `eq.${params.invitacionId}` });
  q.set(
    'precio_pagado',
    params.precioPagadoEsperado === null ? 'is.null' : `eq.${params.precioPagadoEsperado}`,
  );
  const body: Record<string, unknown> = { precio_pagado: params.nuevoPrecioPagado };
  if (params.nuevoEstado) body.estado = params.nuevoEstado;

  const rows = (await sbFetch(cfg, `invitaciones?${q.toString()}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
    prefer: 'return=representation',
  })) as unknown[] | null;
  return Array.isArray(rows) && rows.length > 0;
}
