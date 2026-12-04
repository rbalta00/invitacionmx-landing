// Cliente mínimo de la API de Mercado Pago (solo servidor). Usa fetch nativo, sin SDK.
import { createHmac, timingSafeEqual } from 'crypto';
import { requireEnv, TipoCobro, WEBHOOK_URL } from './config';

const MP_API = 'https://api.mercadopago.com';
const TIMEOUT_MS = 10_000;

export interface PreferenciaCreada {
  id: string;
  init_point: string;
}

export interface PagoMercadoPago {
  id: number;
  status: string;
  transaction_amount: number;
  external_reference: string | null;
  currency_id?: string;
}

/** Error al hablar con Mercado Pago (red, 4xx/5xx). `status` es el código HTTP devuelto, si hubo. */
export class MercadoPagoError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
    this.name = 'MercadoPagoError';
  }
}

async function mpFetch(path: string, init: RequestInit): Promise<unknown> {
  const token = requireEnv('MERCADOPAGO_ACCESS_TOKEN');
  let res: Response;
  try {
    res = await fetch(`${MP_API}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        ...(init.headers ?? {}),
      },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: 'no-store',
    });
  } catch {
    throw new MercadoPagoError('No se pudo conectar con Mercado Pago.');
  }
  const data = (await res.json().catch(() => null)) as unknown;
  if (!res.ok) {
    throw new MercadoPagoError(`Mercado Pago respondió ${res.status}.`, res.status);
  }
  return data;
}

export interface CrearPreferenciaInput {
  invitacionId: string;
  tipo: TipoCobro;
  monto: number;
  titulo: string;
}

/**
 * Crea una preferencia de Checkout Pro. `external_reference` = "<invitacionId>|<tipo>",
 * que el webhook usa para saber a qué invitación y tipo de cobro corresponde el pago.
 */
export async function crearPreferencia(input: CrearPreferenciaInput): Promise<PreferenciaCreada> {
  const body = {
    items: [
      {
        id: `${input.tipo}-${input.invitacionId}`,
        title: input.titulo,
        quantity: 1,
        currency_id: 'MXN',
        unit_price: input.monto,
      },
    ],
    external_reference: `${input.invitacionId}|${input.tipo}`,
    notification_url: WEBHOOK_URL,
    metadata: { invitacion_id: input.invitacionId, tipo: input.tipo },
  };
  const data = (await mpFetch('/checkout/preferences', {
    method: 'POST',
    body: JSON.stringify(body),
  })) as Partial<PreferenciaCreada> | null;
  if (!data?.id || !data.init_point) {
    throw new MercadoPagoError('Respuesta inesperada de Mercado Pago al crear la preferencia.');
  }
  return { id: String(data.id), init_point: data.init_point };
}

/** Consulta el pago real por id. Nunca confiar solo en el cuerpo del webhook. */
export async function obtenerPago(paymentId: string): Promise<PagoMercadoPago> {
  const data = (await mpFetch(`/v1/payments/${encodeURIComponent(paymentId)}`, {
    method: 'GET',
  })) as PagoMercadoPago | null;
  if (!data || typeof data.status !== 'string') {
    throw new MercadoPagoError('Respuesta inesperada de Mercado Pago al consultar el pago.');
  }
  return data;
}

/**
 * Verifica la firma `x-signature` del webhook de Mercado Pago.
 * Manifest: "id:<data.id>;request-id:<x-request-id>;ts:<ts>;" -> HMAC-SHA256 hex con el secreto.
 */
export function verificarFirma(params: {
  xSignature: string | null;
  xRequestId: string | null;
  dataId: string;
  secret: string;
}): boolean {
  const { xSignature, xRequestId, dataId, secret } = params;
  if (!xSignature) return false;

  let ts: string | null = null;
  let v1: string | null = null;
  for (const parte of xSignature.split(',')) {
    const idx = parte.indexOf('=');
    if (idx === -1) continue;
    const clave = parte.slice(0, idx).trim();
    const valor = parte.slice(idx + 1).trim();
    if (clave === 'ts') ts = valor;
    if (clave === 'v1') v1 = valor;
  }
  if (!ts || !v1) return false;

  const idNormalizado = /^[a-z0-9]+$/i.test(dataId) ? dataId.toLowerCase() : dataId;
  let manifest = '';
  if (idNormalizado) manifest += `id:${idNormalizado};`;
  if (xRequestId) manifest += `request-id:${xRequestId};`;
  manifest += `ts:${ts};`;

  const esperado = createHmac('sha256', secret).update(manifest).digest('hex');
  const a = Buffer.from(esperado, 'utf8');
  const b = Buffer.from(v1, 'utf8');
  return a.length === b.length && timingSafeEqual(a, b);
}
