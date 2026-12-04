import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Gracias por registrarte - Invitamx',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

const CODIGO_VALIDO = /^[a-z0-9-]{3,60}$/;

export default function RegistroGraciasPage({
  searchParams,
}: {
  searchParams: { codigo?: string | string[] };
}) {
  const raw = Array.isArray(searchParams.codigo) ? searchParams.codigo[0] : searchParams.codigo;
  const codigo = raw && CODIGO_VALIDO.test(raw) ? raw : null;

  if (!codigo) {
    return (
      <main style={{ maxWidth: '640px', margin: '0 auto', padding: '2.5rem 1.25rem' }}>
        <h1 style={{ fontSize: '26px', fontWeight: 500 }}>Registro no encontrado</h1>
        <p>Vuelve a registrarte desde el formulario.</p>
        <Link href="/registro">Ir al registro</Link>
      </main>
    );
  }

  const linkDatos = `https://invitaciones.invitamx.app/datos/${codigo}`;

  return (
    <main style={{ maxWidth: '640px', margin: '0 auto', padding: '2.5rem 1.25rem' }}>
      <h1 style={{ fontSize: '28px', fontWeight: 500, color: 'var(--primary-dark)', marginBottom: '0.75rem' }}>
        ¡Gracias por registrarte!
      </h1>
      <p style={{ marginBottom: '1rem' }}>
        Completa tus datos y sube tus fotos desde este link:
      </p>
      <p style={{ wordBreak: 'break-all', marginBottom: '1.5rem' }}>
        <a href={linkDatos}>{linkDatos}</a>
      </p>
      <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '1rem' }}>
        Tu registro ya está guardado; no necesitas pagar ahora. Si quieres apartar tu fecha, puedes pagar el anticipo cuando quieras.
      </p>
      <Link href={`/ventas/${codigo}`} style={{ color: 'var(--primary-dark)' }}>
        Pagar el anticipo
      </Link>
    </main>
  );
}
