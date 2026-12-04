// app/produccion/practica/page.tsx  →  URL: /produccion/practica
//
// 🧩 PRÁCTICA EN VIVO FINAL (clase 10): ¡de localhost a producción!
//
// Esta vitrina ANDA en tu compu… pero no está lista para producción. Seguí los pasos marcados con
// "PASO", EN ORDEN. Guardá después de cada uno y mirá el navegador.
//
//   PASO 1 · Mover la URL de la API a una variable de entorno   → .env.local, .env.example y api.ts
//   PASO 2 · Agregar la metadata (SEO)                          → layout.tsx (en esta carpeta)
//   PASO 3 · Un esqueleto mientras carga                        → loading.tsx (archivo nuevo)
//   PASO 4 · <Image /> en vez de <img> + remotePatterns         → acá abajo y next.config.ts
//   PASO 5 · Correr npm run build y arreglar lo que salte       → acá abajo (<Etiqueta>)
//   PASO 6 · Subir a GitHub y deployar en Vercel                → README-CLASE-10.md
//
// ¿Te trabaste? La versión terminada está en app/produccion/vitrina/ (y lib/api.ts).

import Link from "next/link";
import ProductImage from "@/components/ProductImage";
import { esperar } from "@/lib/db-productos";
import { formatPrice, getProducts } from "@/lib/products";
// import Etiqueta from "./Etiqueta"; // ← PASO 5 · descomentá esta línea también
import Ofertas from "./Ofertas";

// La foto del banner vive en OTRO sitio (como si estuviera en Cloudinary o S3)
const BANNER = "https://raw.githubusercontent.com/gasparesc/demo-nextjs/master/public/gta/hero-gta6.jpg";

export default async function PracticaPage() {
  // Hacemos de cuenta que la base de datos tarda 2 segundos.
  // PASO 3 · Hoy, al entrar acá, el navegador se queda "colgado" 2 segundos sin mostrar nada.
  //          Con un loading.tsx en esta carpeta, se ve un esqueleto al instante.
  await esperar(2000);

  const destacados = getProducts().slice(0, 4);

  return (
    <div className="flex flex-col gap-8">
      <section className="relative isolate overflow-hidden rounded-2xl px-6 py-14 text-white sm:px-10">
        {/* PASO 4 · Una <img> común: baja la foto ENTERA (1920 px, JPG), aunque se vea chiquita.
            Cambiala por <Image /> de next/image con fill, priority y sizes (mirá el README).
            Va a tirar un error de "hostname not configured": ahí entra next.config.ts. */}
        {/* eslint-disable-next-line @next/next/no-img-element -- PASO 4: esta <img> la cambiás por <Image /> */}
        <img src={BANNER} alt="Atardecer en Vice City" className="absolute inset-0 -z-20 h-full w-full object-cover" />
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
                {/* PASO 5 · Descomentá la línea de abajo (y el import de arriba). En npm run dev se ve bien…
                    pero npm run build va a fallar. Leé el error y arreglalo. */}
                {/* {producto.stock <= 3 && <Etiqueta texto="¡Últimas unidades!" />} */}
                <p className="mt-1 font-semibold">{producto.name}</p>
                <p className="text-sm text-zinc-600">{formatPrice(producto.price)}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* PASO 1 · Client Component que le pide a la API con Axios (mirá api.ts) */}
      <Ofertas />
    </div>
  );
}
