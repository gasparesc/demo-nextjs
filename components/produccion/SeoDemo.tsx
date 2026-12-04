// components/produccion/SeoDemo.tsx
//
// Sección 3 · SEO con la Metadata API: ¿cómo se ve el link cuando lo compartís?
//
// Elegís una ruta de la tienda, le pedimos su HTML (como hace el robot de Google o de WhatsApp) y
// leemos lo que puso Next.js en el <head>: <title>, la descripción y la imagen (og:image).
// Todo eso sale del `export const metadata` o del `generateMetadata` de cada página.

"use client";

import { useState } from "react";

const rutas = [
  { url: "/", nota: "metadata del layout raíz (title.default)" },
  { url: "/produccion", nota: "export const metadata en la página" },
  { url: "/products/2", nota: "generateMetadata: cambia según el [id]" },
  { url: "/products/5", nota: "generateMetadata: otro producto" },
  { url: "/produccion/vitrina", nota: "práctica terminada (layout.tsx)" },
  { url: "/produccion/practica", nota: "práctica sin metadata (todavía)" },
];

type Vista = { url: string; titulo: string; descripcion: string; imagen: string | null };

export default function SeoDemo() {
  const [vista, setVista] = useState<Vista | null>(null);
  const [cargando, setCargando] = useState<string | null>(null);

  async function previsualizar(url: string) {
    setCargando(url);
    const html = await (await fetch(url)).text();
    const doc = new DOMParser().parseFromString(html, "text/html");
    const meta = (selector: string) => doc.querySelector(selector)?.getAttribute("content") ?? "";
    setVista({
      url,
      titulo: doc.querySelector("title")?.textContent ?? "(sin título)",
      descripcion: meta('meta[name="description"]') || "(sin descripción)",
      imagen: meta('meta[property="og:image"]') || null,
    });
    setCargando(null);
  }

  const dominio = typeof window === "undefined" ? "localhost:3000" : window.location.host;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {rutas.map((r) => (
          <button
            key={r.url}
            onClick={() => previsualizar(r.url)}
            title={r.nota}
            className={`rounded-lg border-2 px-3 py-1.5 font-mono text-xs font-semibold active:scale-95 ${
              vista?.url === r.url ? "border-pink-600 bg-pink-50 text-pink-700" : "border-zinc-200 hover:border-pink-300"
            }`}
          >
            {cargando === r.url ? "…" : r.url}
          </button>
        ))}
      </div>

      {!vista && <p className="text-sm text-zinc-500">👆 Tocá una ruta para ver cómo la muestran Google y WhatsApp.</p>}

      {vista && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Google */}
          <div className="rounded-xl border border-zinc-200 p-4">
            <p className="mb-3 text-xs font-bold uppercase tracking-wide text-zinc-400">🔎 En Google</p>
            <p className="text-xs text-zinc-600">
              {dominio} › {vista.url.replace(/^\//, "").replaceAll("/", " › ")}
            </p>
            <p className="mt-1 text-lg leading-snug text-blue-800">{vista.titulo}</p>
            <p className="mt-1 text-sm text-zinc-600">{vista.descripcion}</p>
          </div>

          {/* WhatsApp */}
          <div className="rounded-xl bg-[#e5ddd5] p-4">
            <p className="mb-3 text-xs font-bold uppercase tracking-wide text-zinc-500">💬 En WhatsApp</p>
            <div className="ml-auto max-w-xs rounded-lg bg-[#d9fdd3] p-1.5 shadow-sm">
              <div className="overflow-hidden rounded-md bg-[#cfe9c7]">
                {vista.imagen && (
                  // eslint-disable-next-line @next/next/no-img-element -- solo una vista previa
                  <img src={new URL(vista.imagen).pathname} alt="" className="h-32 w-full object-cover" />
                )}
                <div className="p-2">
                  <p className="text-sm font-semibold text-zinc-900">{vista.titulo}</p>
                  <p className="line-clamp-2 text-xs text-zinc-600">{vista.descripcion}</p>
                  <p className="mt-1 text-xs text-zinc-500">{dominio}</p>
                </div>
              </div>
              <p className="px-1 pt-1 text-sm break-all text-sky-700">https://{dominio + vista.url}</p>
            </div>
            {!vista.imagen && <p className="mt-2 text-xs text-zinc-600">Esta ruta no tiene og:image: sale sin foto.</p>}
          </div>
        </div>
      )}
    </div>
  );
}
