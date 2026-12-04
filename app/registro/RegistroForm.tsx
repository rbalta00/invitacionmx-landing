'use client';

import { useState } from 'react';
import { EventoClave, PAQUETES, PaqueteLlave } from '../lib/registro/eventos';
import { TEMAS_POR_EVENTO } from '../lib/registro/temas';

interface Props {
  /** Evento fijo (viene de ?evento=). Si es null se muestra el selector de evento. */
  eventoBloqueado: EventoClave | null;
  eventos: ReadonlyArray<{ clave: EventoClave; nombre: string }>;
}

const campo = { width: '100%', padding: '0.6rem', fontSize: '15px', marginTop: '0.25rem' } as const;

export default function RegistroForm({ eventoBloqueado, eventos }: Props) {
  const [eventoSel, setEventoSel] = useState<EventoClave | ''>(eventoBloqueado ?? '');
  const [tema, setTema] = useState('');
  const [paquete, setPaquete] = useState<PaqueteLlave>('premium'); // Estándar como ancla
  const [nombre, setNombre] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [fecha, setFecha] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [mensaje, setMensaje] = useState<string | null>(null);

  const evento = eventoBloqueado ?? (eventoSel || null);
  const temas = evento ? TEMAS_POR_EVENTO[evento] : [];

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setMensaje(null);
    setEnviando(true);
    try {
      const res = await fetch('/api/registro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ evento, tema, paquete, nombre, whatsapp, fecha: fecha || null }),
      });
      const data = (await res.json().catch(() => ({}))) as { codigo?: string; link_datos?: string; error?: string };
      if (!res.ok || !data.codigo) {
        setMensaje(data.error ?? 'No se pudo completar el registro. Intenta de nuevo.');
        return;
      }
      // Entrada directa al formulario de datos de la clienta; si la API no trae link, respaldo a la página de gracias.
      window.location.href = data.link_datos || `/registro/gracias?codigo=${encodeURIComponent(data.codigo)}`;
    } catch {
      setMensaje('Sin conexión con el servidor. Intenta de nuevo.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={enviar} style={{ display: 'grid', gap: '1.1rem' }}>
      {!eventoBloqueado && (
        <label>
          Tipo de evento
          <select required value={eventoSel} onChange={(e) => { setEventoSel(e.target.value as EventoClave); setTema(''); }} style={campo}>
            <option value="">Elige un evento</option>
            {eventos.map((ev) => (
              <option key={ev.clave} value={ev.clave}>{ev.nombre}</option>
            ))}
          </select>
        </label>
      )}

      <label>
        Tema
        <select required value={tema} onChange={(e) => setTema(e.target.value)} style={campo} disabled={!evento || temas.length === 0}>
          <option value="">{!evento ? 'Primero elige un evento' : temas.length === 0 ? 'Catálogo de temas no disponible' : 'Elige un tema'}</option>
          {temas.map((t) => (
            <option key={t.id} value={t.id}>{t.nombre}</option>
          ))}
        </select>
      </label>

      <fieldset style={{ border: '1px solid var(--border)', borderRadius: '12px', padding: '0.9rem' }}>
        <legend style={{ padding: '0 0.4rem' }}>Paquete</legend>
        {PAQUETES.map((p) => (
          <label key={p.llave} style={{ display: 'block', padding: '0.35rem 0' }}>
            <input
              type="radio"
              name="paquete"
              value={p.llave}
              checked={paquete === p.llave}
              onChange={() => setPaquete(p.llave)}
            />{' '}
            {p.nombre} — ${p.precio} MXN
          </label>
        ))}
      </fieldset>

      <label>
        Nombre de la quinceañera / festejado
        <input required minLength={2} maxLength={60} value={nombre} onChange={(e) => setNombre(e.target.value)} style={campo} />
      </label>

      <label>
        Tu WhatsApp (10 dígitos)
        <input required inputMode="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} style={campo} placeholder="2221234567" />
      </label>

      <label>
        Fecha de la fiesta (opcional)
        <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} style={campo} />
      </label>

      {mensaje && <p role="alert" style={{ color: '#b00020', fontSize: '14px' }}>{mensaje}</p>}

      <button
        type="submit"
        disabled={enviando || !evento || !tema || temas.length === 0}
        style={{ padding: '0.85rem', fontSize: '16px', borderRadius: '12px', border: 'none', background: 'var(--primary-dark)', color: '#fff', cursor: 'pointer' }}
      >
        {enviando ? 'Enviando…' : 'Registrarme'}
      </button>
    </form>
  );
}
