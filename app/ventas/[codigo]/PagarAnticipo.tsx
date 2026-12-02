'use client';

import { useState } from 'react';

export default function PagarAnticipo({ codigo }: { codigo: string }) {
  const [enviando, setEnviando] = useState(false);
  const [mensaje, setMensaje] = useState<string | null>(null);

  async function pagar() {
    setMensaje(null);
    setEnviando(true);
    try {
      const res = await fetch('/api/ventas/anticipo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ codigo }),
      });
      const data = (await res.json().catch(() => ({}))) as { init_point?: string; error?: string };
      if (!res.ok || !data.init_point) {
        setMensaje(data.error ?? 'No se pudo generar el link de pago.');
        setEnviando(false);
        return;
      }
      window.location.href = data.init_point;
    } catch {
      setMensaje('Sin conexión con el servidor. Intenta de nuevo.');
      setEnviando(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={pagar}
        disabled={enviando}
        style={{ padding: '0.85rem 1.2rem', fontSize: '16px', borderRadius: '12px', border: 'none', background: 'var(--primary-dark)', color: '#fff', cursor: 'pointer' }}
      >
        {enviando ? 'Abriendo Mercado Pago…' : 'Pagar anticipo con Mercado Pago'}
      </button>
      {mensaje && <p role="alert" style={{ color: '#b00020', fontSize: '14px', marginTop: '1rem' }}>{mensaje}</p>}
    </>
  );
}
