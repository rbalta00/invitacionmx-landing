// POST /api/registro
// Paso 1 (sin pago): crea la invitación en Supabase con estado = "cotizacion".
// Body JSON: { evento, tema, paquete, nombre, whatsapp, fecha? }
// 200: { codigo, link_datos }  — link_datos = https://invitaciones.invitamx.app/datos/<codigo>
import { NextResponse } from 'next/server';
import { ConfigError } from '../../lib/cobro/config';
import { SupabaseError } from '../../lib/cobro/supabase';
import { esEventoClave, esPaqueteLlave, EventoClave, nombreEvento, PAQUETES, PaqueteLlave } from '../../lib/registro/eventos';
import { generarCodigoBase } from '../../lib/registro/codigo';
import { temaValido } from '../../lib/registro/temas';
import { codigoExiste, crearInvitacionRegistro, ESTADO_REGISTRO } from '../../lib/registro/invitaciones';
import { avisarRegistroTelegram } from '../../lib/registro/telegram';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const GENERADOR = 'https://invitaciones.invitamx.app';

function error(status: number, message: string) {
  return NextResponse.json({ error: message }, { status });
}

type Entrada =
  | { ok: true; evento: EventoClave; tema: string; paquete: PaqueteLlave; nombre: string; whatsapp: string; fecha: string | null }
  | { ok: false; message: string };

function validar(body: unknown): Entrada {
  if (!body || typeof body !== 'object') return { ok: false, message: 'El cuerpo debe ser un objeto JSON.' };
  const b = body as Record<string, unknown>;

  if (!esEventoClave(b.evento)) return { ok: false, message: 'Evento inválido.' };
  const evento = b.evento;

  if (!esPaqueteLlave(b.paquete)) return { ok: false, message: 'Paquete inválido.' };

  const tema = typeof b.tema === 'string' ? b.tema.trim() : '';
  if (!temaValido(evento, tema)) return { ok: false, message: 'Elige un tema del catálogo de este evento.' };

  const nombre = typeof b.nombre === 'string' ? b.nombre.trim().replace(/\s+/g, ' ') : '';
  if (nombre.length < 2 || nombre.length > 60) return { ok: false, message: 'Escribe el nombre (2 a 60 caracteres).' };

  const digitos = typeof b.whatsapp === 'string' ? b.whatsapp.replace(/\D/g, '') : '';
  const whatsapp = digitos.slice(-10);
  if (whatsapp.length !== 10) return { ok: false, message: 'WhatsApp inválido: deben ser 10 dígitos.' };

  let fecha: string | null = null;
  if (typeof b.fecha === 'string' && b.fecha.trim() !== '') {
    const f = b.fecha.trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(f) || Number.isNaN(Date.parse(f))) {
      return { ok: false, message: 'Fecha inválida.' };
    }
    fecha = f;
  }

  return { ok: true, evento, tema, paquete: b.paquete, nombre, whatsapp, fecha };
}

async function codigoLibre(nombre: string): Promise<string> {
  for (let intento = 0; intento < 5; intento++) {
    const codigo = generarCodigoBase(nombre);
    if (!(await codigoExiste(codigo))) return codigo;
  }
  throw new Error('No se pudo generar un código único.');
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return error(400, 'El cuerpo debe ser JSON válido.');
  }

  const entrada = validar(body);
  if (!entrada.ok) return error(400, entrada.message);
  const { evento, tema, paquete, nombre, whatsapp, fecha } = entrada;

  try {
    const codigo = await codigoLibre(nombre);
    const precio = PAQUETES.find((p) => p.llave === paquete)!.precio;

    await crearInvitacionRegistro({
      nombre_quinceanera: nombre,
      fecha_fiesta: fecha,
      tema_elegido: tema,
      telefono_whatsapp: whatsapp,
      link_invitacion: `${GENERADOR}/v/${codigo}`,
      estado: ESTADO_REGISTRO,
      precio_total: precio,
      precio_pagado: 0,
      cliente_id: null,
      datos_completos: {
        codigoCorto: codigo,
        nombre,
        paquete,
        whatsappConfirmacion: whatsapp,
        evento,
        tipoEvento: evento,
        tema,
        fecha,
      },
    });

    const linkDatos = `${GENERADOR}/datos/${codigo}`;

    // Aviso al admin por Telegram (mejor esfuerzo: nunca lanza ni bloquea el registro).
    await avisarRegistroTelegram({
      nombre,
      eventoNombre: nombreEvento(evento),
      paqueteNombre: PAQUETES.find((p) => p.llave === paquete)!.nombre,
      whatsapp,
      linkDatos,
    });

    return NextResponse.json({ codigo, link_datos: linkDatos });
  } catch (err) {
    if (err instanceof ConfigError) return error(503, err.message);
    if (err instanceof SupabaseError) {
      console.error('[registro]', err.name, err.message);
      return error(502, 'No se pudo guardar tu registro. Intenta de nuevo.');
    }
    console.error('[registro] error inesperado', err);
    return error(500, 'Error interno al registrar.');
  }
}
