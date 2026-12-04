// Configuración del cobro automático con Mercado Pago (solo servidor).
//
// Montos de anticipo por plan: fijos, según lo indicado por el dueño del negocio.
// Ojo: son distintos a los precios públicos de app/lib/planes.ts (299/499/799);
// el anticipo es solo la parte que se cobra al inicio.
//
// Credenciales: NUNCA aquí. Se leen de variables de entorno (ver requireEnv).

export type TipoCobro = 'anticipo' | 'liquidacion';
export type PlanCodigo = 'basico' | 'estandar' | 'premium';

export const ANTICIPO_POR_PLAN: Record<PlanCodigo, number> = {
  basico: 150,
  estandar: 250,
  premium: 400,
};

/** URL pública a la que Mercado Pago envía las notificaciones de pago. */
export const WEBHOOK_URL = 'https://invitamx.app/api/mercadopago/webhook';

/** Prefijo de la nota de cada abono registrado desde Mercado Pago (clave de idempotencia). */
export const NOTA_MERCADOPAGO_PREFIJO = 'Mercado Pago ';

/** Error de configuración: falta una variable de entorno. Se responde 503 con el mensaje. */
export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConfigError';
  }
}

/** Lee una variable de entorno obligatoria o lanza ConfigError con un mensaje claro. */
export function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new ConfigError(
      `Configuración incompleta: falta la variable de entorno ${name} en el servidor.`,
    );
  }
  return value;
}

/** Normaliza el nombre de plan guardado en la base ("Básico", "basico", etc.) a su código. */
export function normalizarPlan(raw: unknown): PlanCodigo | null {
  if (typeof raw !== 'string') return null;
  const limpio = raw
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .toLowerCase();
  // Llaves de `paquete` en la base: basico ($299), premium ($499 = Estándar), deluxe ($799 = Premium).
  // Se mapean a los códigos internos de ANTICIPO_POR_PLAN (estandar/premium).
  const PAQUETE_A_PLAN = new Map<string, PlanCodigo>([
    ['basico', 'basico'],
    ['premium', 'estandar'],
    ['deluxe', 'premium'],
  ]);
  return PAQUETE_A_PLAN.get(limpio) ?? null;
}
