// Alta de invitaciones desde /registro (solo servidor). Reutiliza sbConfig/sbFetch de cobro/supabase.
// Tabla `invitaciones`, columnas reales: `estado` (texto libre con valores documentados), `paquete`
// (basico | premium | deluxe), `precio_total`, `precio_pagado`, `tema_elegido`, `telefono_whatsapp`,
// `link_invitacion`, `datos_completos` (JSON con codigoCorto), `cliente_id`.
import { sbConfig, sbFetch } from '../cobro/supabase';

export const ESTADO_REGISTRO = 'cotizacion';

export interface InvitacionPorCodigo {
  id: string;
  paquete: unknown;
  estado: string | null;
  precio_pagado: number | string | null;
}

export async function codigoExiste(codigo: string): Promise<boolean> {
  const cfg = sbConfig();
  const q = new URLSearchParams({ select: 'id', 'datos_completos->>codigoCorto': `eq.${codigo}`, limit: '1' });
  const rows = (await sbFetch(cfg, `invitaciones?${q.toString()}`)) as Array<{ id: string }> | null;
  return Array.isArray(rows) && rows.length > 0;
}

export async function crearInvitacionRegistro(row: Record<string, unknown>): Promise<{ id: string }> {
  const cfg = sbConfig();
  const rows = (await sbFetch(cfg, 'invitaciones', {
    method: 'POST',
    body: JSON.stringify(row),
    prefer: 'return=representation',
  })) as Array<{ id: string }> | null;
  if (!rows?.[0]?.id) throw new Error('Supabase no devolvió la invitación creada.');
  return { id: rows[0].id };
}

export async function buscarInvitacionPorCodigo(codigo: string): Promise<InvitacionPorCodigo | null> {
  const cfg = sbConfig();
  const q = new URLSearchParams({
    select: 'id,paquete,estado,precio_pagado',
    'datos_completos->>codigoCorto': `eq.${codigo}`,
    limit: '1',
  });
  const rows = (await sbFetch(cfg, `invitaciones?${q.toString()}`)) as InvitacionPorCodigo[] | null;
  return rows?.[0] ?? null;
}
