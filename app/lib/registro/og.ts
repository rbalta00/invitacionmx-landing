// Vista previa (Open Graph / Twitter) de /registro según el evento del link.
//
// Cada entrada copia el title, description e imagen og de la página propia del evento
// (app/<evento>/page.tsx), para que al compartir /registro?evento=<clave> por WhatsApp salga
// la portada de ese evento y no la de XV. Si cambia algo en una página de evento, cambia aquí.
// XV usa el og global de app/layout.tsx.
import type { EventoClave } from './eventos';

export type OgRegistro = {
  title: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
};

const CLOUDINARY = 'https://res.cloudinary.com/dswrrm5u1/image/upload';

export const OG_REGISTRO: Record<EventoClave, OgRegistro> = {
  xv: {
    title: 'Invitamx - Invitaciones XV Profesionales',
    description: 'Invitaciones XV hermosas, personalizadas y fáciles de compartir.',
    imageUrl: '/images/hero/hero-invitation.jpg',
    imageAlt: 'Ejemplo de invitación digital XV de Invitamx',
  },
  boda: {
    title: 'Invitamx — Invitaciones de Boda Digitales',
    description: 'Invitaciones de boda digitales e interactivas. Pide tu muestra gratis y mírala antes de pagar.',
    imageUrl: `${CLOUDINARY}/v1795661238/ncycjujgnjv9yi4hxazm.jpg`,
    imageAlt: 'Ejemplo de invitación de boda digital de Invitamx',
  },
  cumpleanos: {
    title: 'Invitamx — Invitaciones de Cumpleaños Digitales',
    description: 'Invitaciones de cumpleaños digitales e interactivas. Pide tu muestra gratis y mírala antes de pagar.',
    imageUrl: `${CLOUDINARY}/v1795781329/jcphujfdtcbfuenubphj.jpg`,
    imageAlt: 'Ejemplo de invitación de cumpleaños digital de Invitamx',
  },
  bautizo: {
    title: 'Invitamx — Invitaciones de Bautizo Digitales',
    description:
      'Invitaciones digitales de bautizo con muestra gratis: mírala con el nombre y la foto de tu bebé antes de pagar. Planes desde $299 MXN.',
    imageUrl: `${CLOUDINARY}/v1795786827/xrn51qlxmxwhjam3fn6a.jpg`,
    imageAlt: 'Ejemplo de invitación de bautizo digital de Invitamx',
  },
  'primera-comunion': {
    title: 'Invitamx — Invitaciones de Primera Comunión Digitales',
    description:
      'Invitaciones digitales de primera comunión con muestra gratis: mírala con el nombre y la foto de tu hijo o hija antes de pagar. Planes desde $299 MXN.',
    imageUrl: `${CLOUDINARY}/v1795788122/l9ny45yc3nqavrpdogds.jpg`,
    imageAlt: 'Ejemplo de invitación de primera comunión digital de Invitamx',
  },
  graduacion: {
    title: 'Invitamx — Invitaciones de Graduación Digitales',
    description:
      'Invitaciones digitales de graduación con muestra gratis: mírala con tu nombre y tu foto antes de pagar. Planes desde $299 MXN.',
    imageUrl: `${CLOUDINARY}/v1795789330/jagtdbvsgqo9ce7yzj39.jpg`,
    imageAlt: 'Ejemplo de invitación de graduación digital de Invitamx',
  },
  'baby-shower': {
    title: 'Invitamx — Invitaciones de Baby Shower Digitales',
    description:
      'Invitaciones digitales de baby shower con muestra gratis: mírala con el nombre de tu bebé antes de pagar. Planes desde $299 MXN.',
    imageUrl: `${CLOUDINARY}/v1795790185/s2l7iywwv43pmrnr3sci.jpg`,
    imageAlt: 'Ejemplo de invitación de baby shower digital de Invitamx',
  },
  aniversario: {
    title: 'Invitamx — Invitaciones de Aniversario Digitales',
    description:
      'Invitaciones digitales de aniversario de bodas con muestra gratis: mírala con sus nombres y su foto antes de pagar. Planes desde $299 MXN.',
    imageUrl: `${CLOUDINARY}/v1795790885/cwtpaurdno6fzcozwhcj.jpg`,
    imageAlt: 'Ejemplo de invitación de aniversario digital de Invitamx',
  },
};
