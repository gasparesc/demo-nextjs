// components/produccion/EnvNavegador.tsx
//
// Sección 1 · Las mismas dos variables, leídas desde el NAVEGADOR (Client Component).
//
// ¿Por qué con un botón y no apenas carga? Porque un Client Component TAMBIÉN se dibuja una vez en
// el servidor (para el HTML inicial). Si leyéramos process.env al dibujar, en el servidor el secreto
// existiría y en el navegador no, y React se quejaría de que no coinciden. Con el botón, la lectura
// pasa 100% en el navegador.
//
// Cómo funciona por dentro: cuando Next.js compila, REEMPLAZA cada process.env.NEXT_PUBLIC_algo por
// su valor, escrito como texto adentro del .js. Las demás variables quedan como undefined.

"use client";

import { useState } from "react";
import { buscarEnElJavaScript } from "@/app/produccion/actions";

type Lectura = { secreta: string | undefined; publica: string | undefined };
type Busqueda = Awaited<ReturnType<typeof buscarEnElJavaScript>>;

export default function EnvNavegador({ configurado }: { configurado: boolean }) {
  const [lectura, setLectura] = useState<Lectura | null>(null);
  const [busqueda, setBusqueda] = useState<Busqueda | null>(null);
  const [buscando, setBuscando] = useState(false);

  function leer() {
    // 🌐 Esto corre en el NAVEGADOR
    setLectura({
      secreta: process.env.TIENDA_CLAVE_SECRETA,
      publica: process.env.NEXT_PUBLIC_TIENDA_NOMBRE,
    });
  }

  async function revisarJavaScript() {
    setBuscando(true);
    // Todos los archivos .js que descargó esta pestaña (los ves en DevTools → Network → JS)
    const rutas = performance
      .getEntriesByType("resource")
      .map((r) => new URL(r.name))
      .filter((u) => u.origin === window.location.origin && u.pathname.endsWith(".js"))
      .map((u) => u.pathname);
    setBusqueda(await buscarEnElJavaScript(rutas));
    setBuscando(false);
  }

  return (
    <div className="rounded-xl border-2 border-sky-200 bg-sky-50/40 p-4">
      <p className="text-sm font-bold">🌐 Leído en el NAVEGADOR (Client Component)</p>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-start">
        <button
          onClick={leer}
          className="shrink-0 rounded-lg bg-pink-600 px-3 py-2 text-sm font-semibold text-white hover:bg-pink-700 active:scale-95"
        >
          Leer process.env desde el navegador
        </button>
        {lectura && (
          <ul className="flex min-w-0 flex-col gap-2 font-mono text-xs">
            <li className="rounded-md bg-white p-2">
              process.env.TIENDA_CLAVE_SECRETA →{" "}
              <strong className="text-red-700">{String(lectura.secreta)} 🔒</strong>
              <span className="block font-sans text-zinc-500">Sin NEXT_PUBLIC_: el navegador no la ve. ¡Bien!</span>
            </li>
            <li className="rounded-md bg-white p-2">
              process.env.NEXT_PUBLIC_TIENDA_NOMBRE →{" "}
              <strong className="text-sky-700">{lectura.publica ? `"${lectura.publica}" 🌐` : "undefined"}</strong>
              <span className="block font-sans text-zinc-500">
                {lectura.publica
                  ? "Con NEXT_PUBLIC_: llegó al navegador."
                  : "Todavía no la cargaste en .env.local (o no reiniciaste npm run dev)."}
              </span>
            </li>
          </ul>
        )}
      </div>

      {/* La prueba de que NEXT_PUBLIC_ queda escrita adentro del JavaScript */}
      <div className="mt-4 border-t border-sky-200 pt-4">
        <p className="text-sm text-zinc-700">
          ¿Y cómo llegó al navegador? Next.js la <strong>escribió adentro de un archivo .js</strong> al compilar.
          Revisemos todo el JavaScript que descargó esta pestaña:
        </p>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-start">
          <button
            onClick={revisarJavaScript}
            disabled={buscando || !configurado}
            className="shrink-0 rounded-lg border-2 border-pink-600 px-3 py-2 text-sm font-semibold text-pink-700 hover:bg-pink-50 active:scale-95 disabled:border-zinc-300 disabled:text-zinc-400"
          >
            {buscando ? "Revisando…" : "🔍 Buscar los valores en el JavaScript"}
          </button>
          {!configurado && <p className="text-xs text-zinc-500">Primero creá el .env.local (recuadro amarillo de arriba).</p>}
          {busqueda && (
            <div className="min-w-0 text-sm">
              <p>
                Revisé <strong>{busqueda.revisados}</strong> archivos .js.
              </p>
              <p className="mt-1">
                🌐 El valor de <code>NEXT_PUBLIC_TIENDA_NOMBRE</code> aparece en{" "}
                <strong className="text-sky-700">{busqueda.conPublica}</strong>
                {busqueda.ejemplo && (
                  <span className="block break-all font-mono text-xs text-zinc-500">por ejemplo: {busqueda.ejemplo}</span>
                )}
              </p>
              <p className="mt-1">
                🔒 El valor de <code>TIENDA_CLAVE_SECRETA</code> aparece en{" "}
                <strong className={busqueda.conSecreta ? "text-red-700" : "text-emerald-700"}>{busqueda.conSecreta}</strong>
                {busqueda.conSecreta === 0 ? " ✅ No viajó nunca." : " 😱"}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
