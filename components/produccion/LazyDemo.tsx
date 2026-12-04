// components/produccion/LazyDemo.tsx
//
// Sección 3 · Lazy loading con next/dynamic.
//
// <GraficoVentas> NO viene en el JavaScript inicial de la página. Next.js lo separa en otro
// archivo .js y lo descarga recién cuando lo mostrás. Lo comprobamos mirando la lista de archivos
// que bajó el navegador ANTES y DESPUÉS de tocar el botón.

"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

// ⬇️ La línea importante. ssr: false → ni siquiera se dibuja en el servidor (solo en el navegador).
const GraficoVentas = dynamic(() => import("./GraficoVentas"), {
  ssr: false,
  loading: () => <p className="py-10 text-center text-sm text-zinc-500">⏳ Descargando el gráfico…</p>,
});

// Los .js que descargó la pestaña hasta ahora
function archivosJs() {
  return performance
    .getEntriesByType("resource")
    .filter((r) => r.name.includes("/_next/") && new URL(r.name).pathname.endsWith(".js"))
    .map((r) => ({ nombre: new URL(r.name).pathname, kb: Math.round((r as PerformanceResourceTiming).encodedBodySize / 1024) }));
}

export default function LazyDemo() {
  const [mostrar, setMostrar] = useState(false);
  const [nuevos, setNuevos] = useState<{ nombre: string; kb: number }[] | null>(null);

  function mostrarGrafico() {
    const antes = new Set(archivosJs().map((a) => a.nombre));
    setMostrar(true);
    setNuevos(null);
    // Le damos un momento para que descargue el archivo nuevo y comparamos
    setTimeout(() => setNuevos(archivosJs().filter((a) => !antes.has(a.nombre))), 1200);
  }

  return (
    <div className="rounded-xl border-2 border-zinc-200 p-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-bold">📊 Un componente «pesado» que casi nadie abre</p>
        {!mostrar ? (
          <button
            onClick={mostrarGrafico}
            className="shrink-0 rounded-lg bg-pink-600 px-3 py-2 text-sm font-semibold text-white hover:bg-pink-700 active:scale-95"
          >
            Ver gráfico de ventas
          </button>
        ) : (
          <button
            onClick={() => setMostrar(false)}
            className="shrink-0 rounded-lg border-2 border-zinc-300 px-3 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50"
          >
            Ocultar
          </button>
        )}
      </div>

      {mostrar && (
        <div className="mt-4">
          <GraficoVentas />
        </div>
      )}

      {nuevos && (
        <div className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-950">
          {nuevos.length > 0 ? (
            <>
              <p>
                ✅ Recién al tocar el botón, el navegador descargó <strong>{nuevos.length}</strong> archivo(s) .js nuevo(s):
              </p>
              <ul className="mt-1 font-mono text-xs">
                {nuevos.map((a) => (
                  <li key={a.nombre} className="break-all">
                    {a.nombre} {a.kb > 0 && `(${a.kb} KB)`}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p>
              El gráfico ya estaba descargado de antes (lo abriste y lo cerraste). Recargá la página (F5) y tocá el botón
              de nuevo para ver la descarga.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
