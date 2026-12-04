import type { Metadata } from 'next';
import { esEventoClave, EventoClave, EVENTOS, nombreEvento } from '../lib/registro/eventos';
import { OG_REGISTRO } from '../lib/registro/og';
import RegistroForm from './RegistroForm';

export const dynamic = 'force-dynamic';

type SearchParams = { evento?: string | string[] };

function eventoDeParams(searchParams: SearchParams): EventoClave | null {
  const raw = Array.isArray(searchParams.evento) ? searchParams.evento[0] : searchParams.evento;
  return esEventoClave(raw) ? raw : null;
}

// Sin evento válido se queda la metadata de siempre (og global de XV heredado de layout.tsx).
// Con ?evento=<clave> válida, la vista previa al compartir es la del evento.
export function generateMetadata({ searchParams }: { searchParams: SearchParams }): Metadata {
  const evento = eventoDeParams(searchParams);
  if (!evento) {
    return {
      title: 'Regístrate - Invitamx',
      robots: { index: false, follow: false },
    };
  }
  const og = OG_REGISTRO[evento];
  return {
    title: `Regístrate - ${og.title}`,
    robots: { index: false, follow: false },
    openGraph: {
      title: og.title,
      description: og.description,
      type: 'website',
      url: `https://invitamx.app/registro?evento=${evento}`,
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

// ?evento=<clave> bloquea el registro a ese evento (sin selector). Sin parámetro (o con una clave
// que no existe) el registro muestra el selector de evento.
export default function RegistroPage({ searchParams }: { searchParams: SearchParams }) {
  const eventoBloqueado = eventoDeParams(searchParams);

  return (
    <main style={{ maxWidth: '640px', margin: '0 auto', padding: '2.5rem 1.25rem' }}>
      <h1 style={{ fontSize: '28px', fontWeight: 500, color: 'var(--primary-dark)', marginBottom: '0.5rem' }}>
        {eventoBloqueado ? `Registro: ${nombreEvento(eventoBloqueado)}` : 'Regístrate'}
      </h1>
      <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '1.5rem' }}>
        Elige tu tema y tu paquete, déjanos tus datos y te damos tu link para completar la información y las fotos.
        Tu registro no incluye pago; el anticipo es el siguiente paso.
      </p>
      <RegistroForm
        eventoBloqueado={eventoBloqueado}
        eventos={EVENTOS.map((e) => ({ clave: e.clave, nombre: e.nombre }))}
      />
    </main>
  );
}
