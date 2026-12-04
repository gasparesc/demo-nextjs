// components/produccion/SeoUxDemo.tsx
//
// Sección 3 · Lo que faltaba para producción (2/2): SEO, UX y lazy loading.
// Tres herramientas, tres bloques (y un cuarto para medir):
//   1) Metadata API (SEO)            → SeoDemo.tsx
//   2) loading.tsx y error.tsx (UX)  → links a la vitrina (app/produccion/vitrina/)
//   3) next/dynamic (lazy loading)   → LazyDemo.tsx + GraficoVentas.tsx
//   4) Cómo medirlo: Lighthouse y las Core Web Vitals
//
// Cada bloque: el código (con comentarios) + "Lo clave" en pocas líneas + qué mostrar.
// Este archivo es un Server Component: solo arma los bloques.

import Link from "next/link";
import CodeBlock from "@/components/estilos/CodeBlock";
import SeoDemo from "./SeoDemo";
import LazyDemo from "./LazyDemo";

export default function SeoUxDemo() {
  return (
    <div className="flex flex-col gap-10">
      {/* ─── 1) SEO ─────────────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-4">
        <h3 className="text-lg font-bold">1 · SEO con la Metadata API</h3>

        {/* ¿En qué archivo va? */}
        <div className="rounded-xl border-2 border-pink-300 bg-pink-50/50 p-4">
          <p className="font-bold">📍 ¿En qué archivo va la metadata?</p>
          <p className="mt-1 text-sm text-zinc-700">
            En un <code>layout.tsx</code> o en un <code>page.tsx</code> (nunca en un componente suelto ni en un archivo
            con <code>&quot;use client&quot;</code>). Exportás un objeto llamado <code>metadata</code>, o una función
            llamada <code>generateMetadata</code>. Next.js los busca por ese nombre exacto. En este proyecto:
          </p>
          <div className="mt-3">
            <CodeBlock title="Dónde está la metadata en Leonida Store">{`app/
├── layout.tsx              // 1) LA GENERAL: vale para TODO el sitio
├── produccion/
│   ├── page.tsx            // 2) la de /produccion (pisa lo general)
│   └── vitrina/
│       └── layout.tsx      // 3) la de /produccion/vitrina y lo de adentro
└── products/
    └── [id]/
        └── page.tsx        // 4) generateMetadata: una distinta por producto`}</CodeBlock>
          </div>
          <p className="mt-3 text-sm text-zinc-700">
            <strong>Regla:</strong> se suman de afuera hacia adentro. El layout raíz pone lo general y cada carpeta o
            página <strong>pisa</strong> lo que redefine. ¿Una página no dice nada? Usa lo del layout de arriba.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <CodeBlock title="1) app/layout.tsx · lo general (todo el sitio)">{`export const metadata = {
  title: {
    // si la página no tiene título propio
    default: "Leonida Store · Demo Next.js",
    // si lo tiene: "%s" se reemplaza por ese título
    template: "%s | Leonida Store",
  },
  description: "Tienda de ejemplo para aprender Next.js",
};`}</CodeBlock>
          <CodeBlock title="2) app/produccion/page.tsx · una página fija">{`export const metadata = {
  // pestaña: "Producción y deploy | Leonida Store"
  title: "Producción y deploy",
  // el texto gris de Google
  description: "Variables, build y Vercel",
  // la foto de la tarjetita de WhatsApp
  openGraph: { images: ["/gta/hero-gta6.jpg"] },
};

export default function ProduccionPage() { ... }`}</CodeBlock>
          <CodeBlock title="3) app/produccion/vitrina/layout.tsx · una carpeta entera">{`// En un layout: vale para /produccion/vitrina
// y para cualquier página que pongas adentro
export const metadata = {
  title: "Vitrina de verano",
  description: "Lo más vendido de Leonida Store",
};

export default function VitrinaLayout({ children }) { ... }`}</CodeBlock>
          <CodeBlock title="4) app/products/[id]/page.tsx · depende de datos">{`// Función en vez de objeto: recibe los params de la URL
export async function generateMetadata({ params }) {
  const { id } = await params;          // "2"
  const producto = getProductById(id);  // la Remera
  return { title: producto.name };
}
// pestaña: "Remera Vice City | Leonida Store"

export default async function ProductDetailPage(...) { ... }`}</CodeBlock>
        </div>
        <Clave
          items={[
            <>
              Google y WhatsApp leen el <code>&lt;head&gt;</code> del HTML, sin ejecutar JavaScript. Next.js lo arma en el
              servidor: por eso la metadata va <strong>solo en Server Components</strong> (nunca en un archivo con{" "}
              <code>&quot;use client&quot;</code>).
            </>,
            <>
              <code>metadata</code> si el texto es fijo; <code>generateMetadata</code> si cambia según la URL o la base de
              datos. En un mismo archivo va uno o el otro, no los dos.
            </>,
            <>
              WhatsApp no puede leer <code>localhost</code>: la tarjetita se prueba con la app deployada.
            </>,
          ]}
          mostrar={
            <>
              Tocá <code>/products/2</code> y <code>/products/5</code> (mismo archivo, distinto título) y después{" "}
              <code>/produccion/practica</code> (sin metadata: título genérico y sin foto).
            </>
          }
        />
        <SeoDemo />
      </div>

      {/* ─── 2) UX ──────────────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-4">
        <h3 className="text-lg font-bold">2 · UX profesional sin esfuerzo: loading.tsx y error.tsx</h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-3 rounded-xl border-2 border-zinc-200 p-4">
            <p className="font-semibold">⏳ loading.tsx</p>
            <CodeBlock title="app/produccion/vitrina/loading.tsx">{`// Se ve MIENTRAS page.tsx hace await (la base de datos,
// un fetch). Cuando llegan los datos, lo reemplaza solo.
export default function Loading() {
  return <div className="animate-pulse ..." />; // esqueleto
}`}</CodeBlock>
            <Link
              href="/produccion/vitrina"
              className="self-start rounded-lg bg-pink-600 px-3 py-2 text-sm font-semibold text-white hover:bg-pink-700"
            >
              Abrir la vitrina →
            </Link>
          </div>
          <div className="flex flex-col gap-3 rounded-xl border-2 border-zinc-200 p-4">
            <p className="font-semibold">💥 error.tsx</p>
            <CodeBlock title="app/produccion/vitrina/error.tsx">{`"use client"; // ← siempre (tiene un onClick)

// Se ve si page.tsx explota, en vez de la pantalla en blanco
export default function Error({ error, retry }) {
  // retry() le vuelve a pedir la página al servidor
  return <button onClick={() => retry()}>Reintentar</button>;
}`}</CodeBlock>
            <Link
              href="/produccion/vitrina?romper=1"
              className="self-start rounded-lg border-2 border-pink-600 px-3 py-2 text-sm font-semibold text-pink-700 hover:bg-pink-50"
            >
              Abrir la vitrina rota 💥
            </Link>
          </div>
        </div>
        <CodeBlock title="Dónde van: en la carpeta de la ruta, y Next.js los usa solo">{`app/produccion/vitrina/
├── layout.tsx    // el marco: NO lo tapan ni loading ni error
├── loading.tsx   // mientras page.tsx espera
├── error.tsx     // si page.tsx explota
└── page.tsx`}</CodeBlock>
        <Clave
          items={[
            <>
              Tapan solo la <strong>página</strong>: el layout (la Navbar, el cartel verde) aparece al instante y queda en
              pie aunque haya un error.
            </>,
            <>
              En producción, <code>error.tsx</code> no recibe el mensaje real (podría tener datos internos): solo un código,
              el <code>digest</code>. El mensaje queda en los logs del servidor.
            </>,
            <>
              <code>not-found.tsx</code> (clase 3) es otra cosa: es para el 404, no para errores.
            </>,
          ]}
          mostrar={
            <>
              Abrí la vitrina: esqueleto al toque y los productos a los 1,5 s. Después la rota: <strong>Reintentar</strong>{" "}
              vuelve a fallar porque la URL sigue pidiendo <code className="whitespace-nowrap">?romper=1</code>.
            </>
          }
        />
      </div>

      {/* ─── 3) Lazy loading ────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-4">
        <h3 className="text-lg font-bold">3 · Lazy loading con next/dynamic</h3>
        <CodeBlock title="components/produccion/LazyDemo.tsx  (un Client Component)">{`import dynamic from "next/dynamic";

// En vez de: import GraficoVentas from "./GraficoVentas";
const GraficoVentas = dynamic(() => import("./GraficoVentas"), {
  ssr: false, // solo en el navegador (para librerías que usan window)
  loading: () => <p>Descargando el gráfico…</p>,
});

// Su JavaScript va en un archivo APARTE y se descarga recién acá:
{mostrar && <GraficoVentas />}`}</CodeBlock>
        <Clave
          items={[
            <>
              La página arranca con <strong>menos JavaScript</strong>: si nadie abre el gráfico, su código nunca se baja.
            </>,
            <>
              Usalo para lo pesado que no se ve al cargar: gráficos, mapas, editores, modales. Para componentes chicos no:
              solo suma un pedido más.
            </>,
            <>
              <code>ssr: false</code> solo se puede usar adentro de un Client Component.
            </>,
          ]}
          mostrar={
            <>
              F12 → <strong>Network</strong> → <strong>JS</strong>. Tocá «Ver gráfico de ventas»: aparece un archivo nuevo.
              (Si ya lo abriste, F5 antes.)
            </>
          }
        />
        <LazyDemo />
      </div>

      {/* ─── 4) Medir ───────────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-4">
        <h3 className="text-lg font-bold">4 · ¿Cómo sé si mejoró? Lighthouse</h3>
        <p className="text-sm text-zinc-600">
          F12 → pestaña <strong>Lighthouse</strong> → «Analyze page load». Puntaje de 0 a 100 (🟢 90+) en Performance,
          SEO y más. Medí la app <strong>deployada</strong> (en <code>npm run dev</code> da peor), en incógnito y en modo
          Mobile. Las 3 métricas que mira Google (las <strong>Core Web Vitals</strong>):
        </p>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {[
            { sigla: "LCP", meta: "< 2,5 s", texto: "Cuánto tarda en aparecer lo más grande (el banner).", ayuda: "<Image priority />" },
            { sigla: "CLS", meta: "< 0,1", texto: "Cuánto salta la página mientras carga.", ayuda: "<Image /> con tamaño" },
            { sigla: "INP", meta: "< 200 ms", texto: "Cuánto tarda en reaccionar a un clic.", ayuda: "menos JS: next/dynamic" },
          ].map((m) => (
            <div key={m.sigla} className="rounded-xl border-2 border-zinc-200 p-4">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-2xl font-bold text-pink-700">{m.sigla}</p>
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">{m.meta}</span>
              </div>
              <p className="mt-1 text-sm text-zinc-700">{m.texto}</p>
              <p className="mt-1 font-mono text-xs text-zinc-500">Ayuda: {m.ayuda}</p>
            </div>
          ))}
        </div>
      </div>

      <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-950">
        🍽️ <code>loading.tsx</code> es el cartel de «Estamos preparando tu pedido» en vez de dejarte mirando una pared
        blanca. Y <code>next/dynamic</code> es no cargar la <strong>valija de invierno</strong> en el auto hasta que de
        verdad decidas ir a la nieve.
      </p>
    </div>
  );
}

// "Lo clave": pocas líneas para leer mientras se muestra la demo, y qué hacer en pantalla
function Clave({ items, mostrar }: { items: React.ReactNode[]; mostrar: React.ReactNode }) {
  return (
    <div className="rounded-xl border-l-4 border-pink-400 bg-zinc-50 p-4 text-sm text-zinc-700">
      <p className="font-bold text-zinc-900">🔑 Lo clave</p>
      <ul className="mt-2 flex flex-col gap-1.5">
        {items.map((item, i) => (
          <li key={i}>• {item}</li>
        ))}
      </ul>
      <p className="mt-3 border-t border-zinc-200 pt-2">
        <strong className="text-pink-800">👉 Qué mostrar:</strong> {mostrar}
      </p>
    </div>
  );
}
