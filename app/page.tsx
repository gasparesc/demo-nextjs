// app/page.tsx  →  URL: /
//
// Un page.tsx es lo que convierte a una carpeta en una página que podés visitar.
// Como este está directo en app/, es la página de inicio.
//
// Abajo vas a ver una tabla por clase con todas las rutas del proyecto: tocá cualquiera para ir.

import Image from "next/image";
import Link from "next/link";

// Rutas de la clase 3: estructura del proyecto y App Router
const routesClass3 = [
  { file: "app/page.tsx", url: "/", note: "Esta página" },
  {
    file: "app/products/page.tsx",
    url: "/products",
    note: "Listado + loading.tsx",
  },
  {
    file: "app/products/[id]/page.tsx",
    url: "/products/1",
    note: "Ruta dinámica",
  },
  { file: "app/cart/page.tsx", url: "/cart", note: "Carrito" },
  {
    file: "app/dashboard/page.tsx",
    url: "/dashboard",
    note: "Layout con sidebar",
  },
  {
    file: "app/dashboard/settings/page.tsx",
    url: "/dashboard/settings",
    note: "Ruta anidada",
  },
  {
    file: "app/dashboard/reports/page.tsx",
    url: "/dashboard/reports",
    note: "Botón que dispara error.tsx",
  },
  {
    file: "app/api/products/route.ts",
    url: "/api/products",
    note: "Endpoint de API (JSON)",
  },
  { file: "(no existe)", url: "/no-existe", note: "Muestra not-found.tsx" },
];

// Rutas de la clase 4: navegación avanzada y catch-all
const routesClass4 = [
  {
    file: "app/catalogo/[[...filtros]]/page.tsx",
    url: "/catalogo",
    note: "Optional catch-all (raíz sin filtros)",
  },
  {
    file: "app/catalogo/[[...filtros]]/page.tsx",
    url: "/catalogo/ropa/remeras",
    note: "Mismo archivo, 2 filtros + useParams()",
  },
  {
    file: "app/shop/[...slug]/page.tsx",
    url: "/shop/ropa/remeras/verano",
    note: "Catch-all leído en el servidor",
  },
  {
    file: "app/shop/[...slug]/page.tsx",
    url: "/shop",
    note: "404: el catch-all necesita 1 segmento",
  },
  {
    file: "app/(auth)/login/page.tsx",
    url: "/login",
    note: "Grupo de rutas + useRouter()",
  },
  {
    file: "app/(auth)/register/page.tsx",
    url: "/register",
    note: "Comparte el layout de (auth)",
  },
  {
    file: "app/products/[id]/page.tsx",
    url: "/products/4",
    note: "params (server) vs useParams() (client)",
  },
];

// Rutas de la clase 5: estilos con Tailwind CSS
const routesClass5 = [
  {
    file: "app/estilos/[[...tab]]/page.tsx",
    url: "/estilos",
    note: "Laboratorio: una sección por tema",
  },
  {
    file: "app/estilos/[[...tab]]/page.tsx",
    url: "/estilos/envios",
    note: "Mismo archivo: pestaña activa leída con useParams()",
  },
  {
    file: "app/estilos/practica/page.tsx",
    url: "/estilos/practica",
    note: "Práctica: el catálogo sin estilos",
  },
  {
    file: "components/ProductCard.tsx",
    url: "/products",
    note: "Práctica terminada: grilla + stock",
  },
];

// Rutas de la clase 6: efectos y fetching de APIs
const routesClass6 = [
  {
    file: "app/fetching/page.tsx",
    url: "/fetching",
    note: "Laboratorio: useEffect, custom hooks y fetch en el servidor",
  },
  {
    file: "app/fetching/practica/page.tsx",
    url: "/fetching/practica",
    note: "Práctica: el catálogo con datos de mentira",
  },
  {
    file: "app/fetching/productos/page.tsx",
    url: "/fetching/productos",
    note: "Práctica terminada: 20 productos reales de la API",
  },
  {
    file: "app/fetching/productos/[id]/page.tsx",
    url: "/fetching/productos/1",
    note: "Detalle: fetch de un solo producto con params.id",
  },
];

// Rutas de la clase 7: formularios
const routesClass7 = [
  {
    file: "app/formularios/page.tsx",
    url: "/formularios",
    note: "Laboratorio: controlados, FormData, Server Actions y Zod",
  },
  {
    file: "app/formularios/practica/RegistroForm.tsx",
    url: "/formularios/practica",
    note: "Práctica: el formulario que todavía no hace nada",
  },
  {
    file: "app/formularios/registro/RegistroForm.tsx",
    url: "/formularios/registro",
    note: "Práctica terminada: Server Action + useActionState",
  },
];

// Rutas de la clase 8: estado global
const routesClass8 = [
  {
    file: "app/estado-global/page.tsx",
    url: "/estado-global",
    note: "Laboratorio: prop drilling, Context API, Redux Toolkit y Zustand",
  },
  {
    file: "app/estado-global/practica/layout.tsx",
    url: "/estado-global/practica",
    note: "Práctica: el carrito que todavía no suma nada",
  },
  {
    file: "context/CartContext.tsx",
    url: "/products",
    note: "Práctica terminada: «Agregar al carrito» sube el numerito de la Navbar",
  },
  {
    file: "components/CartView.tsx",
    url: "/cart",
    note: "El carrito global: lista, total, quitar y vaciar",
  },
];

// Rutas de la clase 9: backend con Axios, autenticación y seguridad de rutas
const routesClass9 = [
  {
    file: "app/backend/page.tsx",
    url: "/backend",
    note: "Laboratorio: Axios, CORS, route.ts, cookies, proxy y matcher",
  },
  {
    file: "app/api/productos/route.ts",
    url: "/api/productos",
    note: "Endpoint de API con GET y POST (lo consumimos con Axios)",
  },
  {
    file: "app/backend/practica/page.tsx",
    url: "/backend/practica",
    note: "Práctica: Axios, login y zona privada que todavía no funcionan",
  },
  {
    file: "app/backend/ingresar/page.tsx",
    url: "/backend/ingresar",
    note: "Práctica terminada: login que guarda una cookie HttpOnly",
  },
  {
    file: "app/backend/panel/page.tsx",
    url: "/backend/panel",
    note: "Zona privada: sin sesión, proxy.ts te manda al login",
  },
  {
    file: "app/backend/panel/ventas/[anio]/page.tsx",
    url: "/backend/panel/ventas/2026",
    note: "Subruta protegida por el matcher /backend/panel/:path*",
  },
];

// Rutas de la clase 10: variables de entorno, optimización y deploy
const routesClass10 = [
  {
    file: "app/produccion/page.tsx",
    url: "/produccion",
    note: "Laboratorio: .env, next/image, metadata, build, Vercel e IA",
  },
  {
    file: "app/produccion/practica/page.tsx",
    url: "/produccion/practica",
    note: "Práctica: la vitrina que todavía no está lista para producción",
  },
  {
    file: "app/produccion/vitrina/page.tsx",
    url: "/produccion/vitrina",
    note: "Práctica terminada: metadata, loading.tsx, <Image /> y .env",
  },
  {
    file: "app/produccion/vitrina/error.tsx",
    url: "/produccion/vitrina?romper=1",
    note: "La vitrina rota a propósito: la atrapa error.tsx",
  },
  {
    file: "app/products/[id]/page.tsx",
    url: "/products/2",
    note: "generateMetadata: el título de la pestaña cambia con cada producto",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col gap-10">
      {/* Hero */}
      {/* Hero con imagen de fondo: relative + overflow-hidden, la imagen con "fill" detrás (-z-10)
          y un degradado oscuro encima para que el texto blanco se lea bien. */}
      <section className="relative isolate overflow-hidden rounded-2xl px-6 py-16 text-white sm:px-10 sm:py-24">
        <Image src="/gta/hero-gta6.jpg" alt="" fill priority sizes="100vw" className="-z-20 object-cover object-[75%_center] md:object-center" />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-black/70 via-black/30 to-transparent md:via-black/10" />
        <p className="text-sm font-medium uppercase tracking-wide text-pink-200">
          Bootcamp 5.0 · Next.js
        </p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
          Bienvenido a Leonida Store 🌴
        </h1>
        <p className="mt-3 max-w-xl text-pink-100">
          Autos, motos, ropa y accesorios de Vice City. Una tienda de ejemplo para
          entender cómo Next.js arma las rutas a partir de las carpetas dentro
          de <code>app/</code>.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-block rounded-lg bg-white px-5 py-2.5 font-semibold text-pink-700 hover:bg-pink-50"
        >
          Ver productos →
        </Link>
      </section>

      {/* Tablas carpeta → URL */}
      <RoutesTable
        title="Clase 3 · Carpetas → URL"
        subtitle="Cada carpeta es un segmento de la URL. Hacé clic para navegar."
        rows={routesClass3}
      />
      <RoutesTable
        title="Clase 4 · Navegación avanzada y Catch-All"
        subtitle="Grupos de rutas, useRouter(), useParams() y segmentos catch-all."
        rows={routesClass4}
      />
      <RoutesTable
        title="Clase 5 · Estilos con Tailwind CSS"
        subtitle="Utility-first, responsive, hover/focus, modo oscuro y clases condicionales."
        rows={routesClass5}
      />
      <RoutesTable
        title="Clase 6 · Efectos y fetching de APIs"
        subtitle="useEffect, custom hooks, fetch en el servidor y caché, con datos reales de internet."
        rows={routesClass6}
      />
      <RoutesTable
        title="Clase 7 · Formularios en React y Next.js"
        subtitle="Controlados, no controlados, validación, Server Actions, useActionState y React Hook Form + Zod."
        rows={routesClass7}
      />
      <RoutesTable
        title="Clase 8 · Estado global"
        subtitle="Prop drilling, Context API, Redux Toolkit y Zustand. Y el carrito de la tienda, ahora global de verdad."
        rows={routesClass8}
      />
      <RoutesTable
        title="Clase 9 · Backend, autenticación y seguridad de rutas"
        subtitle="Axios, CORS, Route Handlers, cookies HttpOnly y el proxy. La tienda ahora tiene un login de verdad y una zona privada."
        rows={routesClass9}
      />
      <RoutesTable
        title="Clase 10 · Variables de entorno, optimización y deploy"
        subtitle="De localhost a producción: .env.local, next/image, metadata, loading.tsx, npm run build y Vercel."
        rows={routesClass10}
      />
    </div>
  );
}

// Tabla reutilizable: archivo → URL → qué muestra
function RoutesTable({
  title,
  subtitle,
  rows,
}: {
  title: string;
  subtitle: string;
  rows: { file: string; url: string; note: string }[];
}) {
  return (
    <section>
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="mt-1 text-zinc-600">{subtitle}</p>

      <div className="mt-4 overflow-x-auto rounded-xl border border-zinc-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-100 text-zinc-600">
            <tr>
              <th className="px-4 py-3 font-medium">Archivo</th>
              <th className="px-4 py-3 font-medium">URL</th>
              <th className="px-4 py-3 font-medium">Qué muestra</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((route) => (
              <tr key={route.url} className="border-t border-zinc-100">
                <td className="px-4 py-3 font-mono text-xs text-zinc-700">
                  {route.file}
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={route.url}
                    className="font-mono text-pink-700 hover:underline"
                  >
                    {route.url}
                  </Link>
                </td>
                <td className="px-4 py-3 text-zinc-600">{route.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
