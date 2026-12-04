# Clase 10 · Variables de entorno, optimización y deploy a producción

La clase de cierre. La tienda anda en tu compu: hoy la preparamos para el mundo real. Sacamos los secretos del código con **variables de entorno**, la hacemos más rápida con **`<Image />`**, **`next/font`** y **`next/dynamic`**, la ponemos linda para Google y WhatsApp con la **Metadata API**, revisamos que compile entera con **`npm run build`** y la subimos a internet con **Vercel**. Y cerramos con algo igual de importante: cómo usar la **IA** sin dejar de entender tu código.

## Antes de empezar

Esta clase **no suma librerías**. Lo que sí hay es un archivo nuevo en la raíz: **`.env.example`**. Copialo con el nombre `.env.local` y completá los valores:

```bash
# Mac / Linux / Git Bash
cp .env.example .env.local

# Windows (PowerShell o CMD)
copy .env.example .env.local
```

```bash
# adentro de .env.local, por ejemplo:
TIENDA_CLAVE_SECRETA=vicecity_super_secreta_123
NEXT_PUBLIC_TIENDA_NOMBRE=Leonida Store
```

Después corré `npm run dev` (si ya estaba corriendo, frenalo con `Ctrl+C` y volvé a levantarlo).

Abrí [http://localhost:3000/produccion](http://localhost:3000/produccion) (en la Navbar está como **Deploy**). Es un laboratorio con **una sección por tema** y un índice arriba. Abajo de cada sección, en gris, te dice **en qué archivo está el código**.

> 💡 Sin el `.env.local` todo funciona igual. La única diferencia es que la sección 1 te va a mostrar un cartel amarillo pidiéndote que lo crees.

## Qué hay de nuevo en el proyecto

```
.env.example                    → Los NOMBRES de las variables (este SÍ se sube a GitHub)
.gitignore                      → (actualizado) ignora .env*, pero deja pasar .env.example
next.config.ts                  → (actualizado) tiene comentada la línea del PASO 4 de la práctica

lib/
└── api.ts                      → (actualizado) la baseURL ahora sale de process.env.NEXT_PUBLIC_API_URL

app/
├── layout.tsx                  → (actualizado) metadata con title.template y metadataBase
├── products/[id]/page.tsx      → (actualizado) generateMetadata: el título cambia con cada producto
└── produccion/
    ├── page.tsx                → /produccion · el laboratorio (una sección por tema)
    ├── actions.ts              → La Server Action que busca las variables en el JavaScript (sección 1)
    ├── vitrina/                → /produccion/vitrina · la práctica TERMINADA
    │   ├── layout.tsx          → La metadata (SEO)
    │   ├── page.tsx            → Server Component con <Image /> y la <Etiqueta> completa
    │   ├── loading.tsx         → El esqueleto mientras carga
    │   ├── error.tsx           → El cartel con «Reintentar» (probá /produccion/vitrina?romper=1)
    │   └── Ofertas.tsx         → Axios con lib/api.ts (la URL sale del .env)
    └── practica/               → /produccion/practica · el PUNTO DE PARTIDA de la práctica
        ├── layout.tsx          → Sin metadata (todavía)
        ├── page.tsx            → Con una <img> común y una <Etiqueta> comentada
        ├── api.ts              → Axios con la URL escrita a mano
        ├── Ofertas.tsx
        └── Etiqueta.tsx

components/
├── Navbar.tsx                  → (actualizado) link a "Deploy"
└── produccion/                 → Una demo por tema
    ├── EnvDemo.tsx             → Las variables leídas en el servidor…
    ├── EnvNavegador.tsx        → …y en el navegador (+ la búsqueda en el JavaScript)
    ├── ImagenesDemo.tsx        → <img> vs <Image />, el salto del diseño y las fuentes
    ├── SeoUxDemo.tsx           → Metadata, loading.tsx, error.tsx y next/dynamic
    ├── SeoDemo.tsx             → Cómo se ve cada ruta en Google y en WhatsApp
    ├── LazyDemo.tsx            → next/dynamic, midiendo lo que se descarga
    ├── GraficoVentas.tsx       → El componente "pesado" que se carga con next/dynamic
    ├── BuildDemo.tsx           → dev vs. build vs. start
    ├── ErroresBuild.tsx        → Los 3 errores que más rompen el build
    ├── VercelDemo.tsx          → ¿Estoy en Vercel? + variables y Preview URLs
    ├── PipelineDeploy.tsx      → De git push a la URL pública, paso a paso
    ├── ChecklistDemo.tsx       → El simulador de front + back en producción
    └── IaDemo.tsx              → Code review de un código hecho por IA
```

---

## 1. Variables de entorno: adiós a los secretos en el código ⭐

**Dónde:** [/produccion#seccion-1](http://localhost:3000/produccion#seccion-1). **Código:** [components/produccion/EnvDemo.tsx](components/produccion/EnvDemo.tsx), [EnvNavegador.tsx](components/produccion/EnvNavegador.tsx) y [lib/api.ts](lib/api.ts).

En la clase 9 dejamos la dirección del backend escrita a mano en `lib/api.ts`. ¡Eso rompe en producción! Las direcciones y las claves van en **`.env.local`**, un archivo que Git ignora. Y Next.js tiene una regla clave:

| Variable | ¿Dónde existe? | Ejemplos |
|---|---|---|
| **Sin prefijo** | **Solo en el servidor**. El navegador nunca la ve | `DATABASE_URL`, `JWT_SECRET` |
| **Con `NEXT_PUBLIC_`** | También en el **navegador** (para usarla en Client Components) | `NEXT_PUBLIC_API_URL` |

```bash
# .env.local  (NO se sube)
DATABASE_URL=postgres://user:pass@host/db
JWT_SECRET=mi_clave_super_secreta
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

```ts
// lib/api.ts
export const api = axios.create({ baseURL: process.env.NEXT_PUBLIC_API_URL });
```

```bash
# .env.example  (SÍ se sube: solo los nombres, para que el equipo sepa qué configurar)
DATABASE_URL=
JWT_SECRET=
NEXT_PUBLIC_API_URL=
```

1. Mirá el recuadro oscuro: las dos variables de tu `.env.local`. El servidor (un Server Component) **lee las dos**.
2. Tocá **Leer process.env desde el navegador**: la secreta da `undefined` y la pública llega.
3. Tocá **🔍 Buscar los valores en el JavaScript**. La demo revisa todos los `.js` que bajó tu navegador: el valor de `NEXT_PUBLIC_TIENDA_NOMBRE` aparece **escrito adentro** de uno. Next.js lo copió ahí al compilar. El de la secreta: **0**. Nunca salió del servidor.

> 🚨 **El error típico:** `NEXT_PUBLIC_STRIPE_SECRET_KEY`. Con el prefijo, tu clave privada queda copiada en el JavaScript público y cualquiera la lee con F12. Lo que acabás de ver en el paso 3 es exactamente eso.

> 🤖 Si subís una API key a un repo público de GitHub, hay **bots que la roban en menos de un minuto**. Mirá el [.gitignore](.gitignore): `.env*` está ignorado y solo se salva `.env.example`.

> 🔁 Si cambiás el `.env.local` con `npm run dev` corriendo, Next.js lo suele tomar solo (en la terminal aparece `Reload env: .env.local`). Si no lo toma, reinicialo.

> 🔑 Las variables de entorno son como las **llaves de tu casa**: no las dejás pegadas en el plano de la casa (GitHub). Las guardás en un **llavero privado** (`.env.local`) que solo tiene quien vive ahí: tu compu o Vercel.

## 2. Lo que faltaba para producción (1/2): imágenes y fuentes

**Dónde:** [/produccion#seccion-2](http://localhost:3000/produccion#seccion-2). **Código:** [components/produccion/ImagenesDemo.tsx](components/produccion/ImagenesDemo.tsx), [next.config.ts](next.config.ts) y [app/layout.tsx](app/layout.tsx).

Next.js trae componentes que mejoran mucho la velocidad (Google la mide con las **Core Web Vitals**):

- **`<Image />`** (`import Image from "next/image"`): achica la foto al tamaño en que se va a ver, la convierte a **WebP**, la carga recién cuando vas llegando con el scroll (*lazy loading*) y **guarda su lugar** para que nada salte.
- **`next/font/google`**: descarga la fuente **al compilar** y la sirve desde tu propio dominio. Más rápido y más privado.

```tsx
import Image from "next/image";
<Image src="/logo.png" alt="Logo" width={150} height={50} />
```

1. Tocá **⚖️ Medir cuánto pesa cada una**: es la misma foto. Con `<img>` bajan ~330 KB en JPG de 1920 px. Con `<Image />` bajan ~35 KB en WebP, del tamaño justo. **Un 90 % menos.**
2. Tocá **🐢 Simular conexión lenta**: con `<img>` sin tamaño, el botón de abajo **salta** cuando llega la foto. Con `<Image />`, el lugar ya estaba guardado. Ese salto se llama **CLS** y Google te lo cobra en el puntaje.
3. Tocá **🔍 ¿De dónde bajó las fuentes esta página?**: pedidos a Google, **0**. Todo sale de tu servidor.

**Fotos de otro sitio** (FakeStore, Cloudinary, S3): hay que autorizar el dominio en `next.config.ts`. Es de los errores más comunes:

```ts
// next.config.ts
images: {
  remotePatterns: [{ protocol: "https", hostname: "fakestoreapi.com" }],
},
```

> 🚚 Usar `<img>` común es mandarle a un celular un **póster gigante enrollado en un camión**. Usar `<Image />` es imprimirlo del **tamaño exacto** de su pantalla, y recién cuando abre esa página.

## 3. Lo que faltaba para producción (2/2): SEO, UX y lazy loading ⭐

**Dónde:** [/produccion#seccion-3](http://localhost:3000/produccion#seccion-3). **Código:** [components/produccion/SeoUxDemo.tsx](components/produccion/SeoUxDemo.tsx), [app/products/[id]/page.tsx](app/products/[id]/page.tsx) y [app/produccion/vitrina/](app/produccion/vitrina/page.tsx).

**SEO con la Metadata API** (en `layout.tsx` o `page.tsx`):

```tsx
// Estática
export const metadata = { title: "Mi Tienda", description: "..." };

// Dinámica: cambia según el producto
export async function generateMetadata({ params }) {
  const { id } = await params;
  return { title: `Producto ${id}` };
}
```

> 📌 En el [layout raíz](app/layout.tsx) hay un `title.template: "%s | Leonida Store"`. Por eso, si una página dice `title: "Remera Vice City"`, la pestaña muestra **«Remera Vice City | Leonida Store»**.

**UX profesional sin esfuerzo** (archivos especiales del App Router):

- **`loading.tsx`**: un esqueleto automático mientras un Server Component espera los datos.
- **`error.tsx`** (`"use client"`): atrapa los errores inesperados y muestra un botón **Reintentar** en vez de la pantalla en blanco.

**Lazy loading con `next/dynamic`**: el JavaScript de un componente pesado (un modal, un gráfico, un mapa) se descarga **recién cuando aparece**.

```tsx
import dynamic from "next/dynamic";
const GraficoPesado = dynamic(() => import("./Grafico"), { ssr: false });
```

1. Tocá las rutas de arriba y mirá cómo las muestran **Google** y **WhatsApp**. Compará `/products/2` y `/products/5` (`generateMetadata`) con `/produccion/practica`, que todavía no tiene metadata: sale con el título genérico y sin foto.
2. **Abrir la vitrina →**: el esqueleto aparece al instante y a los 1,5 segundos llegan los productos.
3. **Abrir la vitrina rota 💥**: `error.tsx` con **Reintentar**.
4. Tocá **Ver gráfico de ventas**: el navegador baja un `.js` **nuevo** recién en ese momento. Si ya lo abriste, recargá la página (F5) y probá de nuevo.

> 📏 **Medilo de verdad:** Chrome → F12 → pestaña **Lighthouse** → *Analyze page load*. Te da un puntaje de 0 a 100 en Performance, SEO y accesibilidad. Hacelo en la app deployada: en `npm run dev` los números salen peores porque el modo desarrollo no está optimizado.

> 🍽️ `loading.tsx` es el cartel de «Estamos preparando tu pedido» en vez de dejarte mirando una pared blanca. Y `next/dynamic` es no cargar la **valija de invierno** en el auto hasta que de verdad decidas viajar a la nieve.

## 4. Antes de subir: `npm run dev` vs. `npm run build` ⭐

**Dónde:** [/produccion#seccion-4](http://localhost:3000/produccion#seccion-4). **Código:** [components/produccion/BuildDemo.tsx](components/produccion/BuildDemo.tsx) y [ErroresBuild.tsx](components/produccion/ErroresBuild.tsx).

¡Que funcione en `npm run dev` **no garantiza** que vaya a deployar!

| | `npm run dev` | `npm run build` | `npm run start` |
|---|---|---|---|
| Qué hace | Compila **solo la página que estás mirando** | Compila **TODA** la app de una vez | Sirve lo que armó el build |
| ¿Revisa TypeScript? | No | **Sí**, y frena si hay un error | — |
| Para qué | Programar | Probar antes de subir | Producción (lo que corre en Vercel) |

**Regla de oro:** antes de cada `git push` a producción, corré `npm run build` en tu compu. Vercel corre **exactamente ese comando**: si falla en tu compu, va a fallar en Vercel.

```bash
npm run build    # si pasa sin errores...
npm run start    # ...abrí http://localhost:3000

npx tsc --noEmit # solo revisa los tipos (más rápido)
npm run lint     # ESLint va aparte
```

> 📌 **Ojo con los tutoriales:** hasta Next.js 15, `npm run build` también corría ESLint. En **Next.js 16 ya no**: corré `npm run lint` por tu cuenta.

Los 3 errores que más rompen el build (los mensajes de la demo son los reales de Next.js 16):

1. **Un error de TypeScript** (una prop que falta, un `any` implícito). En dev ni te enterás.
2. **`useState` o `window` sin `"use client"`**. Dev solo te avisa si abrís esa página.
3. **Una variable de entorno que falta durante el build.** En tu compu existe (`.env.local`); en Vercel, no, si no la cargaste.

1. Mirá el cartel de arriba: `process.env.NODE_ENV = "development"`. Frená el servidor, corré `npm run build` y después `npm run start`, y volvé: dice `"production"`.
2. En la salida del build, fijate la tabla de rutas: `○` es **estática** (se arma una vez, en el build) y `ƒ` es **dinámica** (se arma en cada visita).

> 🎭 `npm run dev` es ensayar la obra **en jogging, leyendo el guion**. `npm run build` es el **ensayo general** con vestuario y luces: si te olvidaste una línea, salta ahí, antes de abrir el telón.

## 5. Deploy a producción en Vercel + GitHub (CI/CD) ⭐

**Dónde:** [/produccion#seccion-5](http://localhost:3000/produccion#seccion-5). **Código:** [components/produccion/VercelDemo.tsx](components/produccion/VercelDemo.tsx) y [PipelineDeploy.tsx](components/produccion/PipelineDeploy.tsx).

**Vercel** es la plataforma del equipo que hace Next.js. El plan **Hobby es gratis** e ideal para el portfolio. Son 3 pasos:

1. Subir el proyecto a **GitHub**.
2. En [vercel.com](https://vercel.com): **Add New Project → Import Git Repository**.
3. Cargar las **Environment Variables** (las mismas de tu `.env.local`) y tocar **Deploy**.

Desde ahí, **CI/CD automático**:

- Cada `git push` a la rama principal **actualiza producción solo**.
- Cada rama o Pull Request tiene su **Preview URL** (`mi-tienda-git-feature-carrito.vercel.app`) para probar antes de mergear.

1. Mirá **¿Dónde está corriendo esta página?**: en tu compu dice «💻 En tu compu». Cuando la deployes, abrí la misma sección desde Vercel: te va a mostrar la rama y el commit. Lo saca de variables que **Vercel crea solo** (`VERCEL_ENV`, `VERCEL_GIT_COMMIT_REF`).
2. Tocá **▶ Simular un git push** y seguí el camino hasta la URL pública. Tocá cada paso para releerlo.

> ⚠️ **¿Agregaste o cambiaste una variable después de deployar?** Hacé **Redeploy** (Deployments → ⋯ → Redeploy). Las `NEXT_PUBLIC_` se escriben adentro del JavaScript **durante el build**: sin un build nuevo, siguen con el valor viejo.

> 🧭 ¿Sin Vercel? También están Netlify, Railway, Render o un servidor propio con Docker (`output: "standalone"` en `next.config.ts`).

> 🖨️ CI/CD en Vercel es tener una **imprenta automática** conectada a tu documento: cada vez que guardás la versión final (`git push` a main), en un minuto ya está impresa y repartida en todos los kioscos del mundo.

## 6. Conectando frontend y backend en producción (checklist)

**Dónde:** [/produccion#seccion-6](http://localhost:3000/produccion#seccion-6). **Código:** [components/produccion/ChecklistDemo.tsx](components/produccion/ChecklistDemo.tsx).

Si elegiste la arquitectura de **backend externo** (clase 9), en producción ya **no existe localhost**. El checklist:

1. Deployar el backend de Node/Express (Render o Railway) y la base de datos (Neon, Supabase o MongoDB Atlas).
2. Actualizar `NEXT_PUBLIC_API_URL` en Vercel con la URL **HTTPS** real del backend.
3. Actualizar **CORS** en Express con tu dominio nuevo de Vercel.
4. Si usás cookies HttpOnly: `secure: true` (HTTPS) y el `sameSite` correcto.

```bash
# Variables en Vercel (producción)
NEXT_PUBLIC_API_URL=https://mi-api.onrender.com/api
```

```ts
// CORS en Express (producción)
app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true }));
```

1. Con **🅰️ Backend externo**, tocá **📱 Probar la app desde el celular** sin tildar nada: el pedido frena en el primer punto que falta, con el error que verías de verdad.
2. Andá tildando de a uno y volvé a probar. ¿Qué error aparece si te olvidás solo el de CORS? ¿Y el de las cookies?
3. Pasate a **🅱️ Todo en Next.js**: queda **un solo** ítem. Con Route Handlers y Server Actions te ahorrás el deploy del backend, el CORS y las cookies entre sitios.

> 💸 **Stack gratis típico para el portfolio:** Next.js en Vercel + Express en Render o Railway + PostgreSQL en Neon o Supabase. O todo junto: Next.js en Vercel + Neon.

> 🏘️ En tu compu, el frontend y el backend eran **compañeros de cuarto** (localhost). En producción se mudaron a **barrios distintos**: tenés que actualizar la dirección en el GPS (`.env`) y avisarle al portero del backend (CORS) cuál es tu nueva dirección.

## 7. Programar con IA: leer y entender antes de copiar ⭐

**Dónde:** [/produccion#seccion-7](http://localhost:3000/produccion#seccion-7). **Código:** [components/produccion/IaDemo.tsx](components/produccion/IaDemo.tsx).

Cursor, Copilot, ChatGPT, Gemini, v0: la IA ya es parte del día a día, pero **no reemplaza tu criterio**. Puede inventar funciones que no existen, usar sintaxis vieja (Pages Router en vez de App Router) o meter agujeros de seguridad. Y si no entendés lo que pegaste, cuando falle en producción (o en una entrevista técnica) no vas a saber arreglarlo.

**La regla de oro con la IA:** 1) pedir con contexto ➔ 2) **leer y entender cada línea** ➔ 3) probar y adaptar a tu proyecto. Nada de *copy & paste* ciego.

1. **Code review:** le pedimos a la IA «un login con Axios en Next.js». Anda en tu compu, pero tiene **5 problemas**. Tocá las líneas sospechosas hasta encontrarlos todos. Cada uno es un tema del curso.
2. Antes de aceptar código de la IA, preguntate: ¿usa `"use client"` solo donde hace falta? ¿Valida en el servidor? ¿No expone nada secreto con `NEXT_PUBLIC_`? ¿Es del App Router (`next/navigation`)?

> 💬 **Un buen prompt para aprender:** «Explicame paso a paso por qué falla este build de TypeScript y qué cambia tu solución, sin darme solo el código pegado».

> 💼 **Para el portfolio:** un solo proyecto real deployado en Vercel donde puedas explicar cada línea vale más que 10 proyectos copiados que no sabés defender.

**Para seguir explorando después del curso:** Prisma o Drizzle (ORMs), TanStack Query y testing con Vitest y Playwright.

> ✈️ La IA es como el **piloto automático** de un avión: te acelera muchísimo. Pero si no sabés leer los instrumentos ni revisar el resultado, no te das cuenta cuando te está llevando derecho contra una montaña.

---

## 🧩 Práctica final: ¡de localhost a producción!

Esta práctica no está en `/produccion`: se abre aparte.

**Punto de partida:** [/produccion/practica](http://localhost:3000/produccion/practica) → la carpeta [app/produccion/practica/](app/produccion/practica/page.tsx).
**Versión terminada:** [/produccion/vitrina](http://localhost:3000/produccion/vitrina) → la carpeta [app/produccion/vitrina/](app/produccion/vitrina/page.tsx) y [lib/api.ts](lib/api.ts).

La vitrina **anda en tu compu**, pero no está lista para producción: la URL de la API está escrita a mano, no tiene metadata, se queda colgada 2 segundos sin mostrar nada, el banner es una `<img>` común de 1920 px y tiene un error de TypeScript escondido. Seguí los pasos **en orden** y guardá después de cada uno.

**1. Pasá la URL de la API a una variable de entorno.**

En tu `.env.local` (lo creaste al principio), agregá:

```bash
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

En el [.env.example](.env.example), descomentá la línea del **PASO 1** (que quede `NEXT_PUBLIC_API_URL=`, **sin** el valor: así tu equipo sabe que existe). Y en [api.ts](app/produccion/practica/api.ts):

```ts
export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL, // ← ya no está escrita a mano
  timeout: 5000,
});
```

Probá: en **Ofertas de la semana**, abajo del título, se ve a qué dirección le pide. Las ofertas tienen que seguir cargando.

> Si no aparecen, reiniciá `npm run dev` para que tome la variable nueva.

**2. Agregá la metadata.** En [practica/layout.tsx](app/produccion/practica/layout.tsx), reemplazá la línea del **PASO 2**:

```tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Vitrina de verano",
  description: "Lo más vendido de Leonida Store: autos, ropa y accesorios de Vice City.",
  openGraph: {
    images: ["/gta/hero-gta6.jpg"], // la foto de la tarjetita de WhatsApp
  },
};
```

Probá: la pestaña dice **«Vitrina de verano | Leonida Store»**. Y en [/produccion#seccion-3](http://localhost:3000/produccion#seccion-3), tocá `/produccion/practica`: ahora sale con descripción y foto.

**3. Agregá un esqueleto mientras carga.** Hoy, al entrar a la práctica desde otra página, el navegador se queda **2 segundos sin mostrar nada**. Creá un archivo nuevo `app/produccion/practica/loading.tsx`:

```tsx
export default function Loading() {
  return (
    <div className="flex flex-col gap-4">
      <div className="h-44 animate-pulse rounded-2xl bg-zinc-200" />
      <p className="text-center text-zinc-500">⏳ Estamos preparando la vitrina…</p>
    </div>
  );
}
```

Probá: andá a [/produccion](http://localhost:3000/produccion) y tocá **Ir a la práctica →**. El esqueleto aparece al instante.

**4. Cambiá la `<img>` por `<Image />`.** En [practica/page.tsx](app/produccion/practica/page.tsx), importá `Image` y reemplazá la `<img>` del banner (borrá también la línea `eslint-disable` de arriba):

```tsx
import Image from "next/image";

<Image
  src={BANNER}
  alt="Atardecer en Vice City"
  fill
  priority // es lo primero que se ve: que no espere al scroll
  sizes="(min-width: 1152px) 1152px, 100vw"
  className="-z-20 object-cover"
/>
```

Guardá y… **💥 error**:

```
Error: Invalid src prop (https://raw.githubusercontent.com/...) on `next/image`,
hostname "raw.githubusercontent.com" is not configured under images in your `next.config.js`
```

La foto viene de **otro sitio**. Autorizalo en [next.config.ts](next.config.ts): descomentá la línea del **PASO 4**:

```ts
remotePatterns: [
  { protocol: "https", hostname: "fakestoreapi.com", pathname: "/img/**" },
  { protocol: "https", hostname: "raw.githubusercontent.com" }, // ← nuevo
],
```

Next.js 16 se reinicia solo al guardar `next.config.ts` (en la terminal dice `Found a change in next.config.ts. Restarting the server`). Recargá la página: el banner vuelve. F12 → **Network** → **Img**: ahora la foto sale de `/_next/image` y pesa una fracción de lo que pesaba.

**5. Corré el build (y arreglá lo que salte).** En [practica/page.tsx](app/produccion/practica/page.tsx), descomentá las **dos** líneas del **PASO 5**: el `import Etiqueta` de arriba y la `<Etiqueta>` de las tarjetas. Guardá: en el navegador, el auto tiene su etiqueta **«¡Últimas unidades!»**. Todo bien… ¿no?

Frená `npm run dev` (`Ctrl+C`) y corré:

```bash
npm run build
```

```
  Running TypeScript ...
app/produccion/practica/page.tsx(71,42): error TS2741: Property 'color' is missing in type
'{ texto: string; }' but required in type '{ texto: string; color: string; }'.
Failed to type check.
```

`npm run dev` no revisa los tipos; el build, sí. [Etiqueta.tsx](app/produccion/practica/Etiqueta.tsx) pide **dos** props y le pasamos una. Arreglalo:

```tsx
<Etiqueta texto="¡Últimas unidades!" color="bg-pink-600" />
```

Volvé a correr `npm run build`: tiene que terminar con la tabla de rutas. Después, `npm run start` y abrí [http://localhost:3000/produccion/practica](http://localhost:3000/produccion/practica): es tu app **en modo producción**.

> 🧐 Fijate en la tabla del build: `/produccion/practica` tiene un `○` (estática). Next.js la armó **una vez, durante el build**, así que en producción ni siquiera espera los 2 segundos. La vitrina terminada tiene `ƒ` (dinámica) porque lee `?romper=1` de la URL.

**6. Subilo a GitHub y deployalo en Vercel.**

```bash
git status   # ¿aparece .env.local? NO tiene que aparecer (lo frena el .gitignore)
git add .
git commit -m "Clase 10: listo para producción"
git push
```

> Si clonaste este repo, no podés pushear al original: creá un repo **tuyo** en GitHub y apuntá el proyecto ahí con `git remote set-url origin https://github.com/TU-USUARIO/TU-REPO.git`.

Entrá a tu repo en github.com y confirmá que **`.env.local` no está** en la lista de archivos (y que `.env.example` sí). Después, en [vercel.com](https://vercel.com):

1. **Add New Project → Import Git Repository** → elegí tu repo.
2. En **Environment Variables**, cargá `TIENDA_CLAVE_SECRETA` y `NEXT_PUBLIC_TIENDA_NOMBRE` (podés pegar tu `.env.local` entero) y tocá **Deploy**.
3. Cuando termine, copiá tu URL (`https://tu-proyecto.vercel.app`) y agregá la variable `NEXT_PUBLIC_API_URL=https://tu-proyecto.vercel.app/api`. Hacé **Redeploy**: las `NEXT_PUBLIC_` se escriben en el build.

**¡A probarlo!**

1. Abrí `https://tu-proyecto.vercel.app/produccion/practica` **desde el celular**: las ofertas cargan desde la API de producción.
2. Abrí [/produccion#seccion-5](http://localhost:3000/produccion#seccion-5) en tu URL de Vercel: dice **▲ En Vercel**, con tu rama y tu commit.
3. Corré **Lighthouse** sobre tu URL de producción y mirá los puntajes.
4. Compartí el link por WhatsApp: sale la tarjetita con el título, la descripción y la foto.

> 🧪 **¿Qué pasa si te salteás el paso 1?** Probalo: con la URL escrita a mano (`http://localhost:3000/api`), en tu compu anda. Desde el celular, las ofertas dicen `Network Error`: el celular busca la API en **su propio** `localhost`.

**Bonus · `error.tsx`.** Copiá [vitrina/error.tsx](app/produccion/vitrina/error.tsx) a la carpeta de la práctica y forzá un error (por ejemplo, un `throw new Error("¡Ups!")` en la página). En dev ves tu mensaje; en producción, Next.js lo **esconde** y solo manda un código (`digest`) que buscás en los logs del servidor (en Vercel, la pestaña **Logs**). Así no se filtran datos internos.

---

## Errores que te podés cruzar

| Error | Qué pasa y cómo arreglarlo |
|---|---|
| Una variable da `undefined` en el navegador | No tiene el prefijo `NEXT_PUBLIC_` (y está bien si es secreta), o la agregaste con `npm run dev` corriendo y no la tomó: reinicialo. |
| Una variable da `undefined` en Vercel | `.env.local` no se sube. Cargala en **Settings → Environment Variables** y hacé **Redeploy**. |
| Cambié una `NEXT_PUBLIC_` en Vercel y sigue el valor viejo | Se escriben en el JavaScript durante el build. Hacé **Redeploy**. |
| `hostname "..." is not configured under images in your next.config.js` | Autorizá ese dominio en `images.remotePatterns` de [next.config.ts](next.config.ts). |
| `Image with src "..." is missing required "width" property` | Una `<Image />` necesita `width` y `height`, o `fill` (con un contenedor `relative` y con alto). |
| `error TS2741: Property '...' is missing in type ...` en el build | Le falta una prop obligatoria a un componente. `npm run dev` no lo detecta: por eso se corre `npm run build` antes de subir. |
| `You're importing a module that depends on useState into a React Server Component module` | Falta `"use client"` en ese archivo (o sacá la parte interactiva a un componente aparte). |
| `Error occurred prerendering page "..."` + `Failed to parse URL from undefined/...` | Falta una variable de entorno en el build. Fijate el `undefined` en el mensaje. |
| Las ofertas dicen «la respuesta no es una lista de productos» | `NEXT_PUBLIC_API_URL` no existe o apunta mal (por ejemplo, en el primer deploy, antes de cargarla en Vercel). Revisala y hacé **Redeploy**. |
| `Network Error` desde el celular, pero en tu compu anda | Quedó un `localhost` escrito a mano (o en la variable de Vercel). En producción, `localhost` es el propio celular. |
| `has been blocked by CORS policy` solo en producción | Tu Express permite `http://localhost:3000` pero no tu dominio de Vercel. Actualizá el `origin` de `cors()`. |
| `.env.local` apareció en GitHub | ¡Cambiá **todas** las claves ya mismo (son públicas)! Después: agregalo al `.gitignore` y `git rm --cached .env.local`. |
| El build de Vercel falla y en tu compu andaba | Corré `npm run build` (no `dev`) en tu compu: vas a ver el mismo error. Revisá también que Vercel tenga todas las variables. |
