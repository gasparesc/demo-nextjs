// components/produccion/BuildDemo.tsx
//
// Sección 4 · Antes de subir: npm run dev vs. npm run build.
//
// Arriba, un cartel que te dice EN QUÉ MODO está corriendo esta página ahora mismo
// (process.env.NODE_ENV lo pone Next.js solo: "development" con dev, "production" con build + start).
// Abajo, los 3 errores que más rompen el build, con los mensajes REALES que tira Next.js 16.

import CodeBlock from "@/components/estilos/CodeBlock";
import ErroresBuild from "./ErroresBuild";

const etapas = [
  {
    comando: "npm run dev",
    icono: "🛠️",
    titulo: "El taller",
    color: "border-sky-300 bg-sky-50",
    items: ["Compila solo la página que estás mirando", "No revisa los tipos de TypeScript", "Recarga al guardar"],
  },
  {
    comando: "npm run build",
    icono: "🔍",
    titulo: "La aduana",
    color: "border-amber-300 bg-amber-50",
    items: ["Compila TODA la app de una vez", "Revisa TypeScript (y frena si hay un error)", "Prerenderiza y optimiza"],
  },
  {
    comando: "npm run start",
    icono: "🚀",
    titulo: "Producción",
    color: "border-emerald-300 bg-emerald-50",
    items: ["Sirve lo que armó el build", "Rápido: no compila nada", "Es lo que corre en Vercel"],
  },
];

export default function BuildDemo() {
  const modo = process.env.NODE_ENV; // "development" o "production"
  const enDev = modo === "development";

  return (
    <div className="flex flex-col gap-8">
      {/* ¿En qué modo estoy? */}
      <div
        className={`flex flex-col gap-1 rounded-xl border-2 p-4 sm:flex-row sm:items-center sm:gap-4 ${
          enDev ? "border-sky-300 bg-sky-50" : "border-emerald-300 bg-emerald-50"
        }`}
      >
        <p className="font-mono text-sm">
          process.env.NODE_ENV = <strong>&quot;{modo}&quot;</strong>
        </p>
        <p className="text-sm text-zinc-700">
          {enDev
            ? "🛠️ Estás en npm run dev. Probá: frená el servidor, corré npm run build && npm run start y volvé a esta página."
            : "🚀 Estás viendo la versión de producción (npm run build + npm run start, o Vercel)."}
        </p>
      </div>

      {/* dev → build → start */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {etapas.map((e, i) => (
          <div key={e.comando} className={`relative rounded-xl border-2 p-4 ${e.color}`}>
            <p className="text-2xl">{e.icono}</p>
            <p className="mt-1 font-mono text-sm font-bold">{e.comando}</p>
            <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{e.titulo}</p>
            <ul className="mt-2 flex flex-col gap-1 text-sm text-zinc-700">
              {e.items.map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
            {i < etapas.length - 1 && (
              <span className="absolute -right-3 top-1/2 z-10 hidden -translate-y-1/2 text-xl text-zinc-400 md:block">➔</span>
            )}
          </div>
        ))}
      </div>

      <p className="rounded-xl border-2 border-pink-300 bg-pink-50 p-4 text-sm text-pink-950">
        ⭐ <strong>Regla de oro:</strong> antes de cada <code>git push</code> a producción, corré{" "}
        <code>npm run build</code> en tu compu. Vercel corre exactamente ese comando: si falla en tu compu, va a fallar en
        Vercel. Te ahorrás los commits «fix build», «fix build 2», «ahora sí».
      </p>

      {/* Los 3 errores */}
      <div className="flex flex-col gap-3">
        <h3 className="text-lg font-bold">Los 3 errores que más rompen el build</h3>
        <p className="text-sm text-zinc-600">Tocá cada uno: qué pasa en dev y qué dice el build (mensajes copiados de Next.js 16).</p>
        <ErroresBuild />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <CodeBlock title="Terminal · probar producción en tu compu">{`npm run build    # si termina sin errores...
npm run start    # ...y abrí localhost:3000

# Solo revisar los tipos (más rápido que el build entero):
npx tsc --noEmit

# ESLint va aparte (desde Next.js 16, el build ya no lo corre):
npm run lint`}</CodeBlock>
        <div className="flex flex-col gap-3">
          <p className="rounded-lg bg-zinc-100 p-3 text-sm text-zinc-700">
            📌 <strong>Ojo con los tutoriales:</strong> hasta Next.js 15, <code>npm run build</code> también corría
            ESLint. En Next.js 16 <strong>ya no</strong>: corré <code>npm run lint</code> por tu cuenta (o configuralo en
            GitHub Actions).
          </p>
          <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-950">
            🎭 <code>npm run dev</code> es ensayar la obra <strong>en jogging, leyendo el guion</strong>.{" "}
            <code>npm run build</code> es el <strong>ensayo general</strong> con vestuario y luces: si te olvidaste una
            línea, salta ahí, antes de abrir el telón.
          </p>
        </div>
      </div>
    </div>
  );
}
