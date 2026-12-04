import type { Metadata } from 'next';
import { ANTICIPO_POR_PLAN, normalizarPlan } from '../../lib/cobro/config';
import { buscarInvitacionPorCodigo } from '../../lib/registro/invitaciones';
import PagarAnticipo from './PagarAnticipo';

export const metadata: Metadata = {
  title: 'Anticipo - Invitamx',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

const CODIGO_VALIDO = /^[a-z0-9-]{3,60}$/;

// Paso 2 (opcional): pago del anticipo sobre una invitación ya registrada.
export default async function VentasAnticipoPage({ params }: { params: { codigo: string } }) {
  const codigo = CODIGO_VALIDO.test(params.codigo) ? params.codigo : null;
  const inv = codigo ? await buscarInvitacionPorCodigo(codigo).catch(() => null) : null;
  const plan = inv ? normalizarPlan(inv.paquete) : null;

  if (!codigo || !inv || !plan) {
    return (
      <main style={{ maxWidth: '640px', margin: '0 auto', padding: '2.5rem 1.25rem' }}>
        <h1 style={{ fontSize: '26px', fontWeight: 500 }}>Invitación no encontrada</h1>
      </main>
    );
  }

  const anticipo = ANTICIPO_POR_PLAN[plan];
  const pagado = Number(inv.precio_pagado ?? 0);

  return (
    <main style={{ maxWidth: '640px', margin: '0 auto', padding: '2.5rem 1.25rem' }}>
      <h1 style={{ fontSize: '28px', fontWeight: 500, color: 'var(--primary-dark)', marginBottom: '0.75rem' }}>
        Anticipo de tu invitación
      </h1>
      {pagado >= anticipo ? (
        <p>El anticipo de tu invitación ya está cubierto. ¡Gracias!</p>
      ) : (
        <>
          <p style={{ marginBottom: '1.25rem' }}>Anticipo: ${anticipo} MXN</p>
          <PagarAnticipo codigo={codigo} />
        </>
      )}
    </main>
  );
}
