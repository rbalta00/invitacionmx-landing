// POST /api/mercadopago/webhook
// Notificaciones de Mercado Pago. Flujo:
//  1. Verifica la firma x-signature con MERCADOPAGO_WEBHOOK_SECRET.
//  2. Consulta el pago por id en la API de Mercado Pago (no confía en el cuerpo).
//  3. Si está "approved" y no existe ya un abono con nota "Mercado Pago <id>", registra el abono,
//     suma el monto a invitaciones.precio_pagado y, si cubre el anticipo del plan, marca
//     estado = "anticipo_pagado".
// Códigos: 200 = procesado o ignorado (MP no reintenta); 401 firma inválida;
// 422/409/5xx = MP reintenta (idempotencia protege de duplicados).
import { NextResponse } from 'next/server';
import {
  ANTICIPO_POR_PLAN,
  ConfigError,
  NOTA_MERCADOPAGO_PREFIJO,
  normalizarPlan,
  requireEnv,
  TipoCobro,
} from '../../../lib/cobro/config';
import {
  MercadoPagoError,
  obtenerPago,
  verificarFirma,
} from '../../../lib/cobro/mercadopago';
import {
  actualizarPagadoSiNoCambio,
  eliminarAbono,
  existeAbonoParaNota,
  insertarAbono,
  obtenerInvitacion,
  SupabaseError,
} from '../../../lib/cobro/supabase';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function json(status: number, payload: Record<string, unknown>) {
  return NextResponse.json(payload, { status });
}

/** external_reference = "<invitacionId>|<tipo>" */
function parsearReferencia(ref: string | null): { invitacionId: string; tipo: TipoCobro } | null {
  if (!ref) return null;
  const [invitacionId, tipo] = ref.split('|');
  if (!invitacionId || (tipo !== 'anticipo' && tipo !== 'liquidacion')) return null;
  return { invitacionId, tipo };
}

export async function POST(req: Request) {
  let secret: string;
  try {
    secret = requireEnv('MERCADOPAGO_WEBHOOK_SECRET');
    // Se validan aquí las demás variables para fallar temprano con mensaje claro.
    requireEnv('MERCADOPAGO_ACCESS_TOKEN');
    requireEnv('SUPABASE_URL');
    requireEnv('SUPABASE_SERVICE_ROLE_KEY');
  } catch (err) {
    if (err instanceof ConfigError) return json(503, { error: err.message });
    throw err;
  }

  const url = new URL(req.url);
  let body: Record<string, unknown> = {};
  try {
    const texto = await req.text();
    if (texto) body = JSON.parse(texto) as Record<string, unknown>;
  } catch {
    body = {};
  }

  const tipoEvento =
    url.searchParams.get('type') ??
    url.searchParams.get('topic') ??
    (typeof body.type === 'string' ? body.type : null) ??
    (typeof body.topic === 'string' ? body.topic : null);
  if (tipoEvento !== 'payment') {
    return json(200, { ignored: true, reason: 'evento no es payment' });
  }

  const dataIdRaw =
    url.searchParams.get('data.id') ??
    ((body.data as { id?: unknown } | undefined)?.id ?? url.searchParams.get('id'));
  const dataId = dataIdRaw == null ? '' : String(dataIdRaw);
  if (!dataId) return json(400, { error: 'Falta data.id.' });

  const firmaValida = verificarFirma({
    xSignature: req.headers.get('x-signature'),
    xRequestId: req.headers.get('x-request-id'),
    dataId,
    secret,
  });
  if (!firmaValida) return json(401, { error: 'Firma inválida.' });

  try {
    const pago = await obtenerPago(dataId);
    if (pago.status !== 'approved') {
      return json(200, { ignored: true, reason: `pago en estado ${pago.status}` });
    }

    const ref = parsearReferencia(pago.external_reference);
    if (!ref) {
      console.error('[mp/webhook] external_reference no reconocida', dataId);
      return json(422, { error: 'external_reference no reconocida.' });
    }

    const nota = `${NOTA_MERCADOPAGO_PREFIJO}${dataId}`;
    if (await existeAbonoParaNota(nota)) {
      return json(200, { ok: true, duplicado: true });
    }

    const inv = await obtenerInvitacion(ref.invitacionId);
    if (!inv) {
      console.error('[mp/webhook] invitación no encontrada para pago', dataId);
      return json(422, { error: 'Invitación no encontrada.' });
    }

    const monto = Number(pago.transaction_amount);
    if (!Number.isFinite(monto) || monto <= 0) {
      return json(422, { error: 'Monto de pago inválido.' });
    }

    const abono = await insertarAbono({
      invitacion_id: ref.invitacionId,
      monto,
      nota,
    });

    const pagadoAntes = inv.precio_pagado === null ? null : Number(inv.precio_pagado);
    const nuevoPagado = (pagadoAntes ?? 0) + monto;
    const plan = normalizarPlan(inv.paquete);
    const cubreAnticipo = plan !== null && nuevoPagado >= ANTICIPO_POR_PLAN[plan];

    let actualizado: boolean;
    try {
      actualizado = await actualizarPagadoSiNoCambio({
        invitacionId: ref.invitacionId,
        precioPagadoEsperado: pagadoAntes,
        nuevoPrecioPagado: nuevoPagado,
        nuevoEstatus: cubreAnticipo ? 'anticipo_pagado' : undefined,
      });
    } catch (err) {
      // Compensación: sin actualizar la invitación, el abono no debe quedar suelto.
      if (abono?.id !== undefined) await eliminarAbono(abono.id).catch(() => undefined);
      throw err;
    }

    if (!actualizado) {
      // Otro proceso cambió precio_pagado a la vez: revertimos y dejamos que MP reintente.
      if (abono?.id !== undefined) await eliminarAbono(abono.id).catch(() => undefined);
      return json(409, { error: 'Conflicto al actualizar la invitación; se reintentará.' });
    }

    return json(200, {
      ok: true,
      tipo: ref.tipo,
      monto,
      precio_pagado: nuevoPagado,
      anticipo_cubierto: cubreAnticipo,
    });
  } catch (err) {
    if (err instanceof ConfigError) return json(503, { error: err.message });
    if (err instanceof SupabaseError || err instanceof MercadoPagoError) {
      console.error('[mp/webhook]', err.name, err.message, 'pago', dataId);
      return json(500, { error: 'Error temporal; se reintentará.' });
    }
    console.error('[mp/webhook] error inesperado pago', dataId, err);
    return json(500, { error: 'Error interno.' });
  }
}
