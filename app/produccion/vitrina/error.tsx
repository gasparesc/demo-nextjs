// app/produccion/vitrina/error.tsx
//
// ✅ PRÁCTICA TERMINADA (clase 10) · Bonus.
// Si algo explota en page.tsx, Next.js muestra esto en vez de la pantalla en blanco.
// Los error.tsx SIEMPRE son Client Components ("use client"): tienen un botón con onClick.
//
// retry() vuelve a pedir la página. Ojo: si entraste con ?romper=1, va a volver a fallar
// (la URL sigue pidiendo que se rompa). Por eso también hay un link a la vitrina "sana".
//
// Dato de producción: con npm run dev ves el mensaje real del error. Ya deployado, Next.js lo
// ESCONDE (podría tener datos internos, como una contraseña de la base de datos) y solo manda un
// código, el "digest". Ese código lo buscás en los logs del servidor (en Vercel: pestaña Logs).

"use client";

import Link from "next/link";

export default function VitrinaError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  const mensaje =
    process.env.NODE_ENV === "development"
      ? error.message
      : `Código del error: ${error.digest ?? "?"} (en producción el mensaje real no llega al navegador: buscalo en los logs)`;

  return (
    <div className="flex flex-col items-center rounded-2xl border border-zinc-200 bg-white py-14 text-center">
      <p className="text-5xl">🌧️</p>
      <h2 className="mt-4 text-xl font-bold">Uy, la vitrina no cargó</h2>
      <p className="mt-2 max-w-md px-4 text-zinc-600">Algo falló de nuestro lado. Probá de nuevo en un ratito.</p>
      <p className="mt-2 px-4 font-mono text-xs text-zinc-400">{mensaje}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          onClick={() => retry()}
          className="rounded-lg bg-pink-600 px-5 py-2.5 font-medium text-white hover:bg-pink-700"
        >
          Reintentar
        </button>
        <Link
          href="/produccion/vitrina"
          className="rounded-lg border border-pink-600 px-5 py-2.5 font-medium text-pink-700 hover:bg-pink-50"
        >
          Ir a la vitrina sin romper
        </Link>
      </div>
    </div>
  );
}
