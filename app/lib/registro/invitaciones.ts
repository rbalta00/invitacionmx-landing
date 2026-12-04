// Alta de invitaciones desde /registro (solo servidor). Reutiliza sbConfig/sbFetch de cobro/supabase.
// Tabla `invitaciones` (verificada contra el esquema real del proyecto Supabase "invita"):
// `estado` (texto libre: cotizacion, anticipo_pagado, ...), `precio_total`, `precio_pagado`,
// `tema_elegido`, `telefono_whatsapp`, `link_invitacion`, `datos_completos` (JSON con codigoCorto
// y paquete), `cliente_id`. NO existe columna `paquete` ni `estatus`: el paquete vive en
// datos_completos.paquete (basico | premium | deluxe; premium = Estándar).
import { sbConfig, sbFetch } from '../cobro/supabase';
import { sbConfigRegistro } from './supabase';

export const ESTADO_REGISTRO = 'cotizacion';

export interface InvitacionPorCodigo {
  id: string;
  paquete: unknown;
  estado: string | null;
  precio_pagado: number | string | null;
}

// Alta y chequeo de código: usan sbConfigRegistro() (funciona sin llave de servicio, ver supabase.ts).
export async function codigoExiste(codigo: string): Promise<boolean> {
  const cfg = sbConfigRegistro();
  const q = new URLSearchParams({ select: 'id', 'datos_completos->>codigoCorto': `eq.${codigo}`, limit: '1' });
  const rows = (await sbFetch(cfg, `invitaciones?${q.toString()}`)) as Array<{ id: string }> | null;
  return Array.isArray(rows) && rows.length > 0;
}

export async function crearInvitacionRegistro(row: Record<string, unknown>): Promise<{ id: string }> {
  const cfg = sbConfigRegistro();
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
    select: 'id,datos_completos,estado,precio_pagado',
    'datos_completos->>codigoCorto': `eq.${codigo}`,
    limit: '1',
  });
  const rows = (await sbFetch(cfg, `invitaciones?${q.toString()}`)) as Array<
    Omit<InvitacionPorCodigo, 'paquete'> & { datos_completos: { paquete?: unknown } | null }
  > | null;
  const row = rows?.[0];
  if (!row) return null;
  const { datos_completos, ...resto } = row;
  return { ...resto, paquete: datos_completos?.paquete ?? null };
}
