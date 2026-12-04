// app/produccion/vitrina/page.tsx  →  URL: /produccion/vitrina
//
// ✅ PRÁCTICA TERMINADA (clase 10): la vitrina lista para producción.
// Compará cada parte con el punto de partida (app/produccion/practica/):
//
//   PASO 1 · Las ofertas usan lib/api.ts, que lee la URL de process.env.NEXT_PUBLIC_API_URL
//   PASO 2 · Metadata (SEO)                         → layout.tsx
//   PASO 3 · Un esqueleto mientras carga            → loading.tsx
//   PASO 4 · <Image /> en vez de <img>              → acá abajo (el banner)
//   PASO 5 · <Etiqueta> con todas sus props         → acá abajo (si falta "color", el build falla)
//
// Bonus · error.tsx: abrí /produccion/vitrina?romper=1 y la página explota a propósito.
//
// El banner de esta versión es una foto LOCAL (de /public) para que ande sin tocar next.config.ts.
// En la práctica la foto viene de OTRO dominio, para que practiques remotePatterns.

import Image from "next/image";
import Link from "next/link";
import ProductImage from "@/components/ProductImage";
import { esperar } from "@/lib/db-productos";
import { formatPrice, getProducts } from "@/lib/products";
import Etiqueta from "./Etiqueta";
import Ofertas from "./Ofertas";

export default async function VitrinaPage({
  searchParams,
}: {
  searchParams: Promise<{ romper?: string }>;
}) {
  const { romper } = await searchParams;

  // Hacemos de cuenta que la base de datos tarda 1,5 segundos → mientras, se ve loading.tsx
  await esperar(1500);

  // Bonus: un error inesperado → lo atrapa error.tsx (en vez de una pantalla en blanco)
  if (romper) {
    throw new Error("La base de datos no respondió (lo rompimos a propósito con ?romper=1)");
  }

  const destacados = getProducts().slice(0, 4);

  return (
    <div className="flex flex-col gap-8">
      {/* PASO 4 · <Image /> con priority: es lo primero que se ve, así que no espera al scroll */}
      <section className="relative isolate overflow-hidden rounded-2xl px-6 py-14 text-white sm:px-10">
        <Image
          src="/gta/hero-gta6.jpg"
          alt="Atardecer en Vice City"
          fill
          priority
          sizes="(min-width: 1152px) 1152px, 100vw"
          className="-z-20 object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-black/70 to-transparent" />
        <p className="text-sm font-medium uppercase tracking-wide text-pink-200">Temporada de verano</p>
        <h1 className="mt-2 text-3xl font-bold">Vitrina de Leonida Store 🌴</h1>
        <p className="mt-2 max-w-md text-white/90">Lo más vendido de la semana, directo desde Vice City.</p>
      </section>

      <section>
        <h2 className="text-xl font-bold">Destacados</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {destacados.map((producto) => (
            <Link
              key={producto.id}
              href={`/products/${producto.id}`}
              className="overflow-hidden rounded-xl border border-zinc-200 bg-white hover:border-pink-300"
            >
              <div className="relative h-40 bg-zinc-100">
                <ProductImage product={producto} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" />
              </div>
              <div className="p-3">
                {/* PASO 5 · la Etiqueta con su prop "color" (sin ella, el build no pasa) */}
                {producto.stock <= 3 && <Etiqueta texto="¡Últimas unidades!" color="bg-pink-600" />}
                <p className="mt-1 font-semibold">{producto.name}</p>
                <p className="text-sm text-zinc-600">{formatPrice(producto.price)}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* PASO 1 · Client Component que le pide a la API con Axios (lib/api.ts) */}
      <Ofertas />

      <Link href="/produccion" className="text-sm text-pink-700 hover:underline">
        ← Volver al laboratorio
      </Link>
    </div>
  );
}
