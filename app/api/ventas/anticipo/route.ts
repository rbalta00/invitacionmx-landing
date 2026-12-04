// POST /api/ventas/anticipo  — Paso 2 (opcional, solo ruta web de Ventas).
// Body JSON: { "codigo": string }. Busca la invitación por codigoCorto y reutiliza el endpoint de
// cobro POST /api/mercadopago/preferencia (no duplica la lógica de Mercado Pago).
// 200: { init_point, preference_id }
import { NextResponse } from 'next/server';
import { ANTICIPO_POR_PLAN, normalizarPlan } from '../../../lib/cobro/config';
import { buscarInvitacionPorCodigo } from '../../../lib/registro/invitaciones';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const CODIGO_VALIDO = /^[a-z0-9-]{3,60}$/;

export async function POST(req: Request) {
  let body: { codigo?: unknown };
  try {
    body = (await req.json()) as { codigo?: unknown };
  } catch {
    return NextResponse.json({ error: 'El cuerpo debe ser JSON válido.' }, { status: 400 });
  }
  const codigo = typeof body.codigo === 'string' ? body.codigo.trim() : '';
  if (!CODIGO_VALIDO.test(codigo)) {
    return NextResponse.json({ error: 'Código inválido.' }, { status: 400 });
  }

  let inv;
  try {
    inv = await buscarInvitacionPorCodigo(codigo);
  } catch {
    return NextResponse.json({ error: 'No se pudo consultar la invitación. Intenta de nuevo.' }, { status: 502 });
  }
  if (!inv) return NextResponse.json({ error: 'Invitación no encontrada.' }, { status: 404 });

  const plan = normalizarPlan(inv.paquete);
  if (!plan) return NextResponse.json({ error: 'La invitación no tiene un paquete válido.' }, { status: 422 });

  // Reutiliza el endpoint de cobro existente: valida monto y estado del anticipo allí.
  const res = await fetch(new URL('/api/mercadopago/preferencia', req.url), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ invitacion_id: inv.id, tipo: 'anticipo', monto: ANTICIPO_POR_PLAN[plan] }),
    cache: 'no-store',
  });
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  return NextResponse.json(data, { status: res.status });
}
