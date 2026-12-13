# Invitamx Landing Page

Landing page para captar clientes y dirigirlos a WhatsApp para comprar invitaciones XV.

## Tech Stack

- **Next.js 14** - App Router, React 18
- **TypeScript** - Full type safety
- **Vercel** - Hosting & deployment
- **CSS-in-JS** - Inline styles with CSS variables

## Project Overview

Single-page landing focused on conversion to WhatsApp leads. All CTAs route through WhatsApp with pre-formatted messages by plan.

### Structure

```
app/
├── components/
│   ├── Header.tsx        # Sticky nav
│   ├── Hero.tsx          # Main CTA
│   ├── SocialProof.tsx   # Trust signals (24-48h, 2 rondas, muestra gratis)
│   ├── WhyUs.tsx         # Comparison table (plantilla gratis / freelance / Invitamx)
│   ├── HowItWorks.tsx    # 5-step process
│   ├── Themes.tsx        # Live catalog embed (?catalog=true iframe) -- no hardcoded count
│   ├── Features.tsx      # 11 features
│   ├── Pricing.tsx       # 3 plans + WhatsApp
│   ├── FAQ.tsx           # 7 Q&A
│   ├── Guarantee.tsx     # "Ves antes de pagar" + ajustes incluidos (no es money-back)
│   ├── FinalCTA.tsx      # 4 WhatsApp buttons
│   ├── Footer.tsx        # Branding + legal links
│   ├── FloatingWhatsApp.tsx
│   └── Analytics.tsx     # Pixel + GA tracking
├── privacidad/page.tsx  # Aviso de privacidad
├── terminos/page.tsx    # Términos y condiciones
├── page.tsx             # Main page composition
├── layout.tsx           # Root layout + metadata
└── globals.css          # CSS variables + base styles
```

`Testimonios.tsx` (entre «¿Por Qué Invitamx?» y «Lo que Incluye») hoy
muestra 3 testimonios de MUESTRA, marcados como ejemplo en la propia
página (`ES_MUESTRA`) y en un comentario del componente, porque aún no
hay testimonios de clientes reales/verificados (ver
`ventas/registro-anuncios.txt`). Reemplazarlos por reales antes de
promocionar; no inventar testimonios fuera de esa muestra marcada.

El número real de temas (14 + "Personalizado") vive en
`administradorinvitamx/src/data.ts`, no en este repo -- `Themes.tsx`
embebe el catálogo real en vivo (`?catalog=true`) en vez de hardcodear
el conteo, así nunca queda desactualizado. Si `Pricing.tsx`/`WhyUs.tsx`
mencionan un número de temas en texto, confirmarlo ahí antes de
tocarlo.

## Key Features

✅ WhatsApp integration on every CTA
✅ Facebook Pixel + Google Analytics ready (add IDs in .env.local)
✅ 14 real themes, live-synced via catalog iframe
✅ Responsive mobile-first design
✅ SEO optimized (metadata, og:tags, canonical)
✅ TypeScript for safety
✅ No external UI libraries (custom CSS-in-JS)

## Environment Variables

`.env.local`:
```
NEXT_PUBLIC_WHATSAPP_NUMBER=2217445410
NEXT_PUBLIC_FACEBOOK_PIXEL_ID=your_id_here
NEXT_PUBLIC_GOOGLE_ANALYTICS_ID=your_id_here
```

## Commands

- `npm run dev` — dev server on :3000
- `npm run build` — production build
- `npm run start` — production server
- `npm run type-check` — TypeScript check

## Deployment

### Vercel
1. Push to GitHub
2. Connect repo in Vercel
3. Set env vars in Vercel project settings
4. Auto-deploy on git push

### Domain Setup
- **Dominio principal (desde el 19 de noviembre de 2026): `invitamx.app`** -- DNS/Vercel ya
  configurados desde el panel de Vercel (no tocar eso desde el repo). El dominio viejo
  `invitamx.online` sigue conectado a este mismo proyecto, redirigiendo a `invitamx.app` --
  seguirá vivo hasta junio de 2027, no se desconecta.
- DNS: Point `invitamx.app` to Vercel (`invitamx.online` queda como redirect, ya configurado)
- Vercel: Settings → Domains → `invitamx.app` (principal) + `invitamx.online` (redirect)

## Customization

**Colors**: Edit CSS variables in `app/globals.css`:
```css
--primary: #7F77DD
--primary-dark: #3C3489
--accent: #D85A30
```

**WhatsApp Number**: Update in `.env.local` + re-deploy

**Content**: Edit component JSX directly (no CMS)

**Plans**: Update `Pricing.tsx` array

## Tracking

**Facebook Pixel**: Tracks `PageView` + `Lead` events
**Google Analytics**: Tracks `PageView` + `generate_lead` events
**Event**: Fired when plan button clicked → wrap with `window.trackPlanEvent()`

## Performance

- Zero external fonts (system fonts)
- No image optimization needed (CSS gradients)
- Lazy component loading ready (can wrap components in `React.lazy`)
- ~14KB gzipped initial JS

## SEO

- Metadata in `layout.tsx`
- Open Graph tags
- Twitter card
- Canonical URL
- Structured data ready (add Schema.org if needed)

## Future Enhancements

- [ ] Add form for email capture (before WhatsApp redirect)
- [ ] Newsletter signup
- [ ] Case studies / portfolio section
- [ ] Blog for XV planning tips
- [ ] Schema.org structured data
- [ ] Video testimonials
- [ ] Live chat widget

## Publicar cambios (deploy)

- Repo: `rbalta00/invitacionmx-landing`, rama `main`. Vercel: proyecto `invitacionmx-landing` -> https://invitamx.app (dominio principal desde el 19 de noviembre de 2026). https://www.invitamx.online sigue conectado al mismo proyecto, redirigiendo a invitamx.app hasta junio de 2027 -- no desconectado.
- **Auto-deploy conectado a GitHub** (confirmado 2026-11-02): un `git push` a `main` ya dispara el deploy a produccion solo, no hace falta correr `vercel --prod` aparte. La nota anterior de "deploy manual" quedo desactualizada.
- `.\deploy.ps1 "mensaje"` sigue sirviendo para el commit+push, pero el paso `vercel --prod` dentro del script puede fallar con "Not authorized" si el CLI local de Vercel esta logueado con una cuenta sin acceso al team del proyecto (`team_jIutM0AoPJs93za5xqLWmY2E`, visto con `vercel teams ls` solo trae `isaacrbs-projects`) — no es un problema real, el deploy ya paso via GitHub antes de que ese paso corra. Si se quiere confirmar, revisar `list_deployments` del MCP de Vercel o la propia vercel.com en vez de confiar en el output del CLI local.
- Convencion con el usuario: cuando pida "guardar", "subir" o "publicar" este repo, correr el flujo completo sin preguntar el alcance (ver tambien `D:\repos-activos\SETUP.md` si existe esa carpeta).

## Rol: Encargado de marketing de InvitaMX

El usuario quiere que, cada vez que se hable de marketing/ventas/
anuncios/landing de este negocio, actúes como su encargado de
marketing permanente (no como quien genera un documento una sola
vez). Esto aplica sin que el usuario tenga que pedirlo de nuevo
(pedido explícito 2026-11-02, mismo patrón ya usado para Buen
Cerdito en su propio CLAUDE.md).

**Antes de dar cualquier recomendación o generar anuncios nuevos:**
1. Lee `ventas/registro-anuncios.txt` completo — qué ángulo/avatar/
   formato/producto ya se usó, qué está "usado" vs solo "generado",
   y qué resultados reales existen.
2. Compara contra lo que de verdad se puede vender: precios y
   secciones reales viven en `administradorinvitamx` (repo
   `C:\Users\isaacr\repos\administradorinvitamx\src\data.ts`), no en
   este repo — la landing solo debe prometer lo que ese panel puede
   entregar de verdad. El manual de usuario
   (`D:\InvitaMX\invitamx-manual-usuario.html`) y el material de
   campaña ya generado (`D:\InvitaMX\`) son referencia adicional, no
   viven en git.
3. No inventes precios, temas, plazos, garantías ni testimonios —
   todo dato debe venir del código real, del manual, o de lo que el
   usuario confirme. Al 2026-11-02 el negocio no tiene ningún
   testimonio de cliente real/verificado — no fabricar ninguno hasta
   que el usuario confirme que existen casos reales.

**Al generar anuncios/recomendaciones nuevas:**
- No repitas combinaciones de ángulo+avatar+formato+producto ya
  registradas (salvo que el usuario pida explícitamente repetir algo
  que funcionó bien).
- Guarda el lote en `ventas/anuncios-<fecha>.txt` y agrega las filas
  correspondientes a `ventas/registro-anuncios.txt`.
- Da recomendaciones paso a paso de ejecución (objetivo de campaña,
  presupuesto, cómo medir, cuándo escalar/pausar), no solo el copy.

**Preguntas que SIEMPRE hay que hacerle al usuario antes de cerrar el
tema** (no las puede responder por su cuenta ninguna herramienta):
- ¿Ya publicó algo de lo generado anteriormente? ¿Qué tal le fue
  (conversaciones de WhatsApp, cuántas pagaron el anticipo)? — sin
  esto no se puede marcar nada como "usado" con resultado real en el
  registro.
- ¿Cambió algo del negocio desde la última vez (precios, paquetes,
  temas nuevos, políticas de pases/ajustes) que no se refleje
  todavía en `ventas/`?
- Antes de comitear/publicar cualquier archivo nuevo de `ventas/` o
  cambio a la landing, confirmar explícitamente (igual que con
  cualquier otro cambio de este repo).

**Mantener actualizado, no solo crear una vez:** cada conversación de
marketing nueva debe dejar `ventas/registro-anuncios.txt` al día
antes de terminar.
