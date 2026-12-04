// components/produccion/PipelineDeploy.tsx
//
// Sección 5 · El camino de un git push hasta la URL pública, paso a paso.
// Es una SIMULACIÓN (no deploya nada): tocás "Simular un git push" y se van prendiendo los pasos
// con lo que pasa de verdad en cada uno.

"use client";

import { useState } from "react";

const pasos = [
  {
    icono: "💻",
    titulo: "VS Code",
    accion: "git push",
    log: "Enumerating objects: 12, done.\nTo github.com:tu-usuario/mi-tienda.git\n   a1b2c3d..e4f5a6b  main -> main",
    detalle: "Subís tus cambios. .env.local se queda en tu compu (lo frena el .gitignore).",
  },
  {
    icono: "🐙",
    titulo: "GitHub",
    accion: "Guarda el código",
    log: "Push recibido en main\n→ aviso a Vercel (webhook)",
    detalle: "GitHub le avisa a Vercel que hay código nuevo. La primera vez lo conectás con «Add New Project → Import Git Repository».",
  },
  {
    icono: "▲",
    titulo: "Vercel",
    accion: "npm install + npm run build",
    log: "Running \"npm run build\"\n▲ Next.js 16.4.6\n✓ Compiled successfully\n✓ Generating static pages (38/38)\nBuild Completed in /vercel/output [42s]",
    detalle: "Corre EL MISMO build que en tu compu, con las Environment Variables que cargaste en Settings. Si falla, producción sigue con la versión anterior.",
  },
  {
    icono: "📱",
    titulo: "URL pública",
    accion: "https://mi-tienda.vercel.app",
    log: "✓ Production: https://mi-tienda.vercel.app\n  HTTPS incluido · CDN en todo el mundo",
    detalle: "Con HTTPS y servida desde servidores cerca de cada usuario. Pasá el link por el chat y entrá desde el celular.",
  },
];

export default function PipelineDeploy() {
  const [paso, setPaso] = useState(-1); // -1: todavía no empezó
  const [corriendo, setCorriendo] = useState(false);

  function simular() {
    setCorriendo(true);
    setPaso(0);
    pasos.forEach((_, i) => {
      if (i > 0) setTimeout(() => setPaso(i), i * 1100);
    });
    setTimeout(() => setCorriendo(false), (pasos.length - 1) * 1100);
  }

  const actual = paso >= 0 ? pasos[paso] : null;

  return (
    <div className="rounded-xl border-2 border-zinc-200 p-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-semibold">🔁 Deploy automático (CI/CD): de tu compu al celular</p>
        <button
          onClick={simular}
          disabled={corriendo}
          className="shrink-0 rounded-lg bg-pink-600 px-3 py-2 text-sm font-semibold text-white hover:bg-pink-700 active:scale-95 disabled:bg-zinc-400"
        >
          {corriendo ? "Deployando…" : paso === pasos.length - 1 ? "↺ Simular otro push" : "▶ Simular un git push"}
        </button>
      </div>

      <ol className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-4">
        {pasos.map((p, i) => {
          const hecho = i < paso || (i === paso && !corriendo);
          const enCurso = i === paso && corriendo;
          return (
            <li key={p.titulo}>
              <button
                onClick={() => !corriendo && setPaso(i)}
                className={`flex h-full w-full flex-col items-center gap-1 rounded-lg border-2 p-3 text-center transition ${
                  enCurso
                    ? "animate-pulse border-amber-400 bg-amber-50"
                    : hecho || i <= paso
                      ? "border-emerald-400 bg-emerald-50"
                      : "border-zinc-200 bg-white text-zinc-400"
                }`}
              >
                <span className="text-2xl">{p.icono}</span>
                <span className="text-sm font-bold">
                  {i + 1}. {p.titulo}
                </span>
                <span className="font-mono text-xs break-all">{p.accion}</span>
              </button>
            </li>
          );
        })}
      </ol>

      {actual ? (
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          <pre className="overflow-x-auto rounded-lg bg-zinc-900 p-3 font-mono text-xs leading-relaxed text-emerald-300">{actual.log}</pre>
          <p className="text-sm text-zinc-700">{actual.detalle}</p>
        </div>
      ) : (
        <p className="mt-4 text-sm text-zinc-500">
          La primera vez son 3 pasos: subir el proyecto a GitHub, importarlo en vercel.com y cargar las variables. Desde ahí,
          cada <code>git push</code> a main actualiza producción solo.
        </p>
      )}
    </div>
  );
}
