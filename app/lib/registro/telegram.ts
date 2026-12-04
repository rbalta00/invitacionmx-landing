// Aviso por Telegram al admin cuando entra un registro nuevo (solo servidor).
// Reutiliza el endpoint del Generador (administradorinvitamx), que ya tiene el bot configurado:
// no se leen ni se necesitan variables de Telegram en este proyecto.
// MEJOR ESFUERZO: nunca lanza, nunca hace fallar el registro, y acota la espera con un timeout.
const NOTIFY_URL = 'https://invitaciones.invitamx.app/api/notify-telegram';
const TIMEOUT_MS = 3000;

export interface AvisoRegistro {
  nombre: string;
  eventoNombre: string;
  paqueteNombre: string;
  whatsapp: string;
  linkDatos: string;
}

export function mensajeRegistro(a: AvisoRegistro): string {
  return `🆕 Registro nuevo en InvitaMX — ${a.nombre} · ${a.eventoNombre} · Paquete ${a.paqueteNombre} · WhatsApp ${a.whatsapp} · Su formulario: ${a.linkDatos}`;
}

export async function avisarRegistroTelegram(a: AvisoRegistro): Promise<void> {
  try {
    const res = await fetch(NOTIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mensaje: mensajeRegistro(a) }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: 'no-store',
    });
    // Respuesta no-OK: se ignora a propósito (el aviso es opcional).
    void res;
  } catch {
    // Error de red o timeout: se ignora; el registro ya quedó guardado.
  }
}
