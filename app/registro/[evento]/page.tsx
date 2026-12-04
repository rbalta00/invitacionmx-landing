import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { esEventoClave, EventoClave, EVENTOS, nombreEvento } from '../../lib/registro/eventos';
import { OG_REGISTRO } from '../../lib/registro/og';
import RegistroForm from '../RegistroForm';

export const dynamic = 'force-dynamic';

type Params = { evento: string };

// Dirección propia por evento: /registro/<clave> (p. ej. /registro/cumpleanos).
// Cada evento tiene una URL que nunca se compartió antes, así la vista previa de WhatsApp
// se genera desde cero con la portada de ese evento. /registro?evento=<clave> sigue igual.
export function generateMetadata({ params }: { params: Params }): Metadata {
  if (!esEventoClave(params.evento)) {
    return { robots: { index: false, follow: false } };
  }
  const evento: EventoClave = params.evento;
  const og = OG_REGISTRO[evento];
  const url = `https://invitamx.app/registro/${evento}`;
  return {
    title: `Regístrate - ${og.title}`,
    robots: { index: false, follow: false },
    openGraph: {
      title: og.title,
      description: og.description,
      type: 'website',
      url,
      siteName: 'Invitamx',
      images: [{ url: og.imageUrl, width: 1200, height: 630, alt: og.imageAlt }],
    },
    twitter: {
      card: 'summary_large_image',
      title: og.title,
      description: og.description,
      images: [og.imageUrl],
    },
  };
}

// Mismo formulario que /registro?evento=<clave>: evento bloqueado, sin selector.
export default function RegistroEventoPage({ params }: { params: Params }) {
  if (!esEventoClave(params.evento)) {
    notFound();
  }
  const evento: EventoClave = params.evento;

  return (
    <main style={{ maxWidth: '640px', margin: '0 auto', padding: '2.5rem 1.25rem' }}>
      <h1 style={{ fontSize: '28px', fontWeight: 500, color: 'var(--primary-dark)', marginBottom: '0.5rem' }}>
        {`Registro: ${nombreEvento(evento)}`}
      </h1>
      <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '1.5rem' }}>
        Elige tu tema y tu paquete, déjanos tus datos y te damos tu link para completar la información y las fotos.
        Tu registro no incluye pago; el anticipo es el siguiente paso.
      </p>
      <RegistroForm
        eventoBloqueado={evento}
        eventos={EVENTOS.map((e) => ({ clave: e.clave, nombre: e.nombre }))}
      />
    </main>
  );
}
