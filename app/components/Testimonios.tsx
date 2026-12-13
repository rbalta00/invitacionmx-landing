export interface Testimonio {
  nombre: string; // "Nombre I." -- con autorización de la clienta cuando sean reales
  evento: string; // p. ej. "XV años de mi hija"
  ciudad: string; // p. ej. "Puebla, Pue."
  texto: string; // sus palabras, sin editar el sentido
  calificacion: number; // 1 a 5 estrellas
}

// ============================================================================
// TESTIMONIOS DE MUESTRA — reemplazar por testimonios reales antes de promocionar
// ----------------------------------------------------------------------------
// Los 3 de abajo son EJEMPLOS inventados solo para ver cómo queda la sección.
// No son clientas reales. Para publicar los de verdad:
//   1. Sustituye el contenido de TESTIMONIOS_MUESTRA por testimonios reales
//      (solo con autorización de la clienta; no se editan sus palabras).
//   2. Pon ES_MUESTRA en false (quita el aviso "ejemplo" que hoy se ve en la página).
//   3. Si aún no hay ninguno, deja el arreglo vacío: la sección no se muestra.
// ============================================================================
const ES_MUESTRA = true;

const TESTIMONIOS_MUESTRA: Testimonio[] = [
  {
    nombre: 'Mariana G.',
    evento: 'XV años de mi hija',
    ciudad: 'Puebla, Pue.',
    texto:
      'Vi mi invitación lista antes de pagar y eso me dio mucha confianza. Se la mandé a toda la familia por WhatsApp y todos preguntaban quién la había hecho. Los ajustes que pedí me los hicieron sin complicarse.',
    calificacion: 5,
  },
  {
    nombre: 'Lupita R.',
    evento: 'Mis XV años',
    ciudad: 'Puebla, Pue.',
    texto:
      'No tenía tiempo para andar con diseñadores. Les mandé mis datos y en un par de días ya tenía mi invitación con música y cuenta regresiva. Mis amigas quedaron fascinadas.',
    calificacion: 5,
  },
  {
    nombre: 'Daniela M.',
    evento: 'XV años de mi sobrina',
    ciudad: 'Puebla, Pue.',
    texto:
      'Lo que más me gustó fue que los invitados confirman desde la misma invitación. Ya no tuve que andar anotando uno por uno en mi libreta, y el mapa del salón le ahorró muchas preguntas a la familia.',
    calificacion: 5,
  },
];

// Colores del avatar (derivados de la paleta del sitio, con buen contraste con texto blanco)
const AVATAR_COLORES = ['var(--primary)', 'var(--primary-dark)', '#8A6420'];

function iniciales(nombre: string): string {
  const partes = nombre.replace(/\./g, '').trim().split(/\s+/);
  const primera = partes[0]?.[0] ?? '';
  const segunda = partes.length > 1 ? partes[1][0] : '';
  return (primera + segunda).toUpperCase();
}

function Estrellas({ calificacion }: { calificacion: number }) {
  const total = Math.max(0, Math.min(5, Math.round(calificacion)));
  return (
    <div
      role="img"
      aria-label={`${total} de 5 estrellas`}
      style={{ fontSize: '16px', letterSpacing: '2px', lineHeight: 1, marginBottom: '1rem' }}
    >
      <span style={{ color: 'var(--accent)' }}>{'★'.repeat(total)}</span>
      <span style={{ color: 'var(--border)' }}>{'★'.repeat(5 - total)}</span>
    </div>
  );
}

interface TestimoniosProps {
  titulo?: string;
  testimonios?: Testimonio[];
  esMuestra?: boolean;
}

export default function Testimonios({
  titulo = 'Lo que dicen nuestras clientas',
  testimonios = TESTIMONIOS_MUESTRA,
  esMuestra = testimonios === TESTIMONIOS_MUESTRA ? ES_MUESTRA : false,
}: TestimoniosProps = {}) {
  if (testimonios.length === 0) return null;

  return (
    <section id="testimonios" style={{
      maxWidth: '1200px',
      margin: '4rem auto',
      padding: '0 2rem',
    }}>
      <h2 style={{
        fontSize: '28px',
        fontWeight: 500,
        textAlign: 'center',
        marginBottom: esMuestra ? '0.75rem' : '3rem',
        color: 'var(--primary-dark)',
      }}>
        {titulo}
      </h2>
      {esMuestra && (
        <p style={{
          textAlign: 'center',
          color: 'var(--text-secondary)',
          fontSize: '13px',
          marginBottom: '3rem',
          maxWidth: '560px',
          marginLeft: 'auto',
          marginRight: 'auto',
        }}>
          Testimonios de ejemplo para mostrar el diseño de la sección; todavía no son opiniones de clientas reales.
        </p>
      )}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '24px',
        alignItems: 'stretch',
      }}>
        {testimonios.map((t, idx) => (
          <figure
            key={idx}
            style={{
              background: 'var(--bg-white)',
              borderRadius: '12px',
              padding: '1.75rem',
              border: '1px solid var(--border)',
              margin: 0,
              display: 'flex',
              flexDirection: 'column',
              position: 'relative',
            }}
          >
            {esMuestra && (
              <span style={{
                position: 'absolute',
                top: '1rem',
                right: '1rem',
                fontSize: '10px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.03em',
                color: 'var(--text-secondary)',
                background: 'var(--surface-light)',
                borderRadius: '999px',
                padding: '2px 8px',
              }}>
                Ejemplo
              </span>
            )}
            <Estrellas calificacion={t.calificacion} />
            <blockquote style={{
              fontSize: '14px',
              color: 'var(--text-primary)',
              lineHeight: '1.6',
              margin: '0 0 1.5rem',
              flexGrow: 1,
            }}>
              &ldquo;{t.texto}&rdquo;
            </blockquote>
            <figcaption style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div
                aria-hidden="true"
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  background: AVATAR_COLORES[idx % AVATAR_COLORES.length],
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '15px',
                  fontWeight: 600,
                  flexShrink: 0,
                }}
              >
                {iniciales(t.nombre)}
              </div>
              <div>
                <p style={{
                  fontSize: '14px',
                  fontWeight: 600,
                  color: 'var(--primary-dark)',
                  margin: 0,
                }}>
                  {t.nombre}
                </p>
                <p style={{
                  fontSize: '13px',
                  color: 'var(--text-secondary)',
                  margin: 0,
                }}>
                  {t.evento} · {t.ciudad}
                </p>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
