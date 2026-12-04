import type { Metadata } from 'next';
import { esEventoClave, EventoClave, EVENTOS, nombreEvento } from '../lib/registro/eventos';
import RegistroForm from './RegistroForm';

export const metadata: Metadata = {
  title: 'Regístrate - Invitamx',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

// ?evento=<clave> bloquea el registro a ese evento (sin selector). Sin parámetro (o con una clave
// que no existe) el registro muestra el selector de evento.
export default function RegistroPage({
  searchParams,
}: {
  searchParams: { evento?: string | string[] };
}) {
  const raw = Array.isArray(searchParams.evento) ? searchParams.evento[0] : searchParams.evento;
  const eventoBloqueado: EventoClave | null = esEventoClave(raw) ? raw : null;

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
