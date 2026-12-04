// POST /api/mercadopago/preferencia
// Body JSON: { "invitacion_id": string, "tipo": "anticipo" | "liquidacion", "monto": number }
// Respuesta 200: { "init_point": string, "preference_id": string }
import { NextResponse } from 'next/server';
import {
  ANTICIPO_POR_PLAN,
  ConfigError,
  normalizarPlan,
  TipoCobro,
} from '../../../lib/cobro/config';
import { crearPreferencia, MercadoPagoError } from '../../../lib/cobro/mercadopago';
import { obtenerInvitacion, SupabaseError } from '../../../lib/cobro/supabase';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const UUID_O_ID = /^[A-Za-z0-9-]{1,64}$/;

function error(status: number, message: string) {
  return NextResponse.json({ error: message }, { status });
}

function validarEntrada(body: unknown):
  | { ok: true; invitacionId: string; tipo: TipoCobro; monto: number }
  | { ok: false; message: string } {
  if (!body || typeof body !== 'object') {
    return { ok: false, message: 'El cuerpo debe ser un objeto JSON.' };
  }
  const b = body as Record<string, unknown>;

  const invitacionId = typeof b.invitacion_id === 'string' ? b.invitacion_id.trim() : '';
  if (!UUID_O_ID.test(invitacionId)) {
    return { ok: false, message: 'invitacion_id inválido.' };
  }
  if (b.tipo !== 'anticipo' && b.tipo !== 'liquidacion') {
    return { ok: false, message: 'tipo debe ser "anticipo" o "liquidacion".' };
  }
  const monto = typeof b.monto === 'string' ? Number(b.monto) : b.monto;
  if (typeof monto !== 'number' || !Number.isFinite(monto) || monto <= 0) {
    return { ok: false, message: 'monto debe ser un número mayor que cero.' };
  }
  const centavos = Math.round(monto * 100);
  if (Math.abs(centavos - monto * 100) > 1e-6) {
    return { ok: false, message: 'monto admite como máximo 2 decimales.' };
  }
  return { ok: true, invitacionId, tipo: b.tipo, monto: centavos / 100 };
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return error(400, 'El cuerpo debe ser JSON válido.');
  }

  const entrada = validarEntrada(body);
  if (!entrada.ok) return error(400, entrada.message);
  const { invitacionId, tipo, monto } = entrada;

  try {
    const inv = await obtenerInvitacion(invitacionId);
    if (!inv) return error(404, 'Invitación no encontrada.');

    const plan = normalizarPlan(inv.paquete);
    if (!plan) return error(422, 'La invitación no tiene un plan válido (Básico, Estándar o Premium).');

    const pagado = Number(inv.precio_pagado ?? 0);
    const total = Number(inv.precio_total);

    if (tipo === 'anticipo') {
      const anticipo = ANTICIPO_POR_PLAN[plan];
      if (monto !== anticipo) {
        return error(422, `El anticipo del plan ${plan} es $${anticipo} MXN.`);
      }
      if (pagado >= anticipo) {
        return error(409, 'El anticipo de esta invitación ya está cubierto.');
      }
    } else {
      if (!Number.isFinite(total)) {
        return error(422, 'La invitación no tiene precio_total válido.');
      }
      const saldo = total - pagado;
      if (saldo <= 0) return error(409, 'Esta invitación ya no tiene saldo pendiente.');
      if (monto > saldo) {
        return error(422, `El monto excede el saldo pendiente ($${saldo} MXN).`);
      }
    }

    const titulo =
      tipo === 'anticipo' ? 'Invitación XV - Anticipo' : 'Invitación XV - Liquidación';
    const pref = await crearPreferencia({ invitacionId, tipo, monto, titulo });

    return NextResponse.json({ init_point: pref.init_point, preference_id: pref.id });
  } catch (err) {
    if (err instanceof ConfigError) return error(503, err.message);
    if (err instanceof SupabaseError || err instanceof MercadoPagoError) {
      console.error('[mp/preferencia]', err.name, err.message);
      return error(502, 'No se pudo crear el link de pago. Intenta de nuevo.');
    }
    console.error('[mp/preferencia] error inesperado', err);
    return error(500, 'Error interno al crear el link de pago.');
  }
}
