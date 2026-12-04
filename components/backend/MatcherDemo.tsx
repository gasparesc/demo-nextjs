// components/backend/MatcherDemo.tsx
//
// Sección 7 · Filtrando qué rutas proteger: el matcher
//
// Un probador: elegís qué patrones tiene el matcher y ves qué URLs intercepta el proxy (✅) y
// cuáles ignora (—). Y si sacás el matcher del todo, el proxy corre en TODO: ¡hasta en el logo
// y en /login! Eso arma el bucle infinito clásico (ERR_TOO_MANY_REDIRECTS), que simulamos abajo.
//
// Acá el matcher se SIMULA en el navegador (con una versión simplificada de las reglas de Next.js).
// El de verdad está en proxy.ts.

"use client";

import { useState } from "react";
import CodeBlock from "@/components/estilos/CodeBlock";

const patronesDisponibles = ["/backend/panel/:path*", "/perfil/:path*", "/checkout"];

const urls = [
  { url: "/", nota: "pública" },
  { url: "/login", nota: "pública" },
  { url: "/backend/panel", nota: "privada" },
  { url: "/backend/panel/ventas/2026", nota: "privada, anidada" },
  { url: "/perfil/datos", nota: "privada" },
  { url: "/checkout", nota: "privada" },
  { url: "/checkout/pago", nota: "¿y esta?" },
  { url: "/logo.svg", nota: "imagen" },
  { url: "/_next/static/chunks/app.js", nota: "JavaScript de Next" },
];

// "/x/:path*" → /x y todo lo que cuelgue de /x/   ·   "/x" → solo /x exacto
function coincide(patron: string, url: string) {
  if (patron.endsWith("/:path*")) {
    const base = patron.slice(0, -"/:path*".length);
    return url === base || url.startsWith(`${base}/`);
  }
  return url === patron;
}

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function MatcherDemo() {
  const [sinMatcher, setSinMatcher] = useState(false);
  const [activos, setActivos] = useState<string[]>(patronesDisponibles);
  const [propia, setPropia] = useState("/perfil/configuracion/avatar");
  const [bucle, setBucle] = useState<string[] | null>(null);
  const [corriendo, setCorriendo] = useState(false);

  function toggle(patron: string) {
    setActivos((prev) => (prev.includes(patron) ? prev.filter((p) => p !== patron) : [...prev, patron]));
  }

  const intercepta = (url: string) => sinMatcher || activos.some((p) => coincide(p, url));

  // Un proxy "ingenuo": si no hay cookie, redirige a /login. ¿Qué pasa al visitar /login?
  async function simularLogin() {
    setCorriendo(true);
    const pasos = ["GET /login"];
    setBucle([...pasos]);
    if (!intercepta("/login")) {
      setBucle([...pasos, "→ /login no está en el matcher: el proxy ni se despierta", "✅ Se ve la página de login"]);
      setCorriendo(false);
      return;
    }
    for (let i = 0; i < 20; i++) {
      await esperar(90);
      pasos.push(`🛂 proxy: sin cookie → 307 redirect a /login  (${i + 1})`);
      setBucle([...pasos]);
    }
    await esperar(200);
    setBucle([...pasos, "💥 ERR_TOO_MANY_REDIRECTS · Esta página no funciona: te redireccionó demasiadas veces"]);
    setCorriendo(false);
  }

  const config = sinMatcher
    ? "// export const config = ...  (¡no hay matcher!)"
    : `export const config = {\n  matcher: [${activos.map((p) => `"${p}"`).join(", ")}],\n};`;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div className="flex min-w-0 flex-col gap-3">
          <p className="text-sm font-semibold">Armá tu matcher:</p>
          {patronesDisponibles.map((p) => (
            <label key={p} className={`flex items-center gap-2 text-sm ${sinMatcher ? "text-zinc-400" : ""}`}>
              <input
                type="checkbox"
                checked={activos.includes(p)}
                disabled={sinMatcher}
                onChange={() => toggle(p)}
                className="size-4 accent-pink-600"
              />
              <code>{p}</code>
            </label>
          ))}
          <label className="mt-1 flex items-center gap-2 rounded-lg bg-red-50 p-2 text-sm font-semibold text-red-800">
            <input
              type="checkbox"
              checked={sinMatcher}
              onChange={(e) => {
                setSinMatcher(e.target.checked);
                setBucle(null);
              }}
              className="size-4 accent-red-600"
            />
            Sin matcher (borrar el config)
          </label>
          <CodeBlock title="proxy.ts">{config}</CodeBlock>
        </div>

        <div className="min-w-0 overflow-x-auto rounded-xl border border-zinc-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-100 text-zinc-600">
              <tr>
                <th className="px-3 py-2 font-medium">URL</th>
                <th className="px-3 py-2 font-medium">¿El proxy corre?</th>
              </tr>
            </thead>
            <tbody>
              {urls.map((u) => (
                <FilaUrl key={u.url} url={u.url} nota={u.nota} corre={intercepta(u.url)} />
              ))}
              <tr className="border-t border-zinc-100">
                <td className="px-3 py-2">
                  <label htmlFor="url-propia" className="sr-only">
                    Probá una URL
                  </label>
                  <input
                    id="url-propia"
                    value={propia}
                    onChange={(e) => setPropia(e.target.value)}
                    className="w-full min-w-0 rounded-md border border-zinc-300 px-2 py-1 font-mono text-xs"
                  />
                  <span className="text-xs text-zinc-400">escribí la tuya</span>
                </td>
                <td className="px-3 py-2 align-top">
                  <Resultado corre={intercepta(propia)} />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-xl border-2 border-zinc-900 p-4 sm:p-5">
        <p className="font-semibold">🔁 El bug clásico: el bucle infinito</p>
        <p className="mt-1 text-sm text-zinc-600">
          Un proxy que dice «si no hay cookie, andá a <code>/login</code>»… ¿y si también corre EN <code>/login</code>?
          Probalo con y sin matcher.
        </p>
        <button
          onClick={simularLogin}
          disabled={corriendo}
          className="mt-3 rounded-lg bg-pink-600 px-3 py-2 font-mono text-xs font-semibold text-white hover:bg-pink-700 active:scale-95 disabled:bg-zinc-400"
        >
          ▶ Visitar /login sin cookie
        </button>
        {bucle && (
          <div className="mt-3 max-h-56 overflow-auto rounded-lg bg-zinc-900 p-3 font-mono text-xs text-zinc-200">
            {bucle.map((l, i) => (
              <p key={i} className={l.startsWith("💥") ? "font-bold text-red-400" : l.startsWith("✅") ? "text-emerald-300" : ""}>
                {l}
              </p>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <p className="rounded-xl bg-zinc-100 p-4 text-sm text-zinc-700">
          ⚡ El matcher además hace la app <strong>más rápida</strong>: en las páginas públicas, las imágenes y el CSS, el
          proxy ni se despierta. Y <code>:path*</code> protege una carpeta y <strong>todas</strong> sus subrutas: no hace
          falta listar cada una.
        </p>
        <p className="rounded-xl bg-sky-50 p-4 text-sm text-sky-950">
          🛃 Sin matcher, el guardia te pediría el pasaporte hasta para ir al baño o mirar la vidriera. Con matcher, le das
          una lista exacta: «Solo pedí documento en el área VIP (<code>/backend/panel</code>) y en las oficinas (
          <code>/perfil</code>)».
        </p>
      </div>
    </div>
  );
}

function FilaUrl({ url, nota, corre }: { url: string; nota: string; corre: boolean }) {
  return (
    <tr className="border-t border-zinc-100">
      <td className="px-3 py-2">
        <code className="break-all text-xs">{url}</code> <span className="text-xs text-zinc-400">({nota})</span>
      </td>
      <td className="px-3 py-2">
        <Resultado corre={corre} />
      </td>
    </tr>
  );
}

function Resultado({ corre }: { corre: boolean }) {
  return corre ? (
    <span className="font-semibold text-emerald-700">✅ interceptada</span>
  ) : (
    <span className="text-zinc-400">— ignorada</span>
  );
}
