// components/produccion/ChecklistDemo.tsx
//
// Sección 6 · Conectando frontend y backend en producción (checklist).
//
// Un SIMULADOR: elegís la arquitectura (clase 9), tildás lo que ya hiciste y tocás "Probar desde
// el celular". El pedido viaja por el diagrama y frena en el PRIMER punto que falta, con el error
// que verías de verdad en la consola.

"use client";

import { useState } from "react";
import CodeBlock from "@/components/estilos/CodeBlock";

type Arquitectura = "externo" | "next";
type Clave = "backend" | "url" | "cors" | "cookies";

const items: { clave: Clave; titulo: string; detalle: string; soloExterno: boolean; error: string; explicacion: string }[] = [
  {
    clave: "backend",
    titulo: "Deployar el backend y la base de datos",
    detalle: "Express en Render o Railway · base en Neon, Supabase o MongoDB Atlas",
    soloExterno: false,
    error: "❌ Error: connect ECONNREFUSED 127.0.0.1:5432",
    explicacion:
      "La base de datos sigue en tu compu. En producción no existe localhost: «localhost» es el propio servidor de Vercel (o el celular), y ahí no hay nada.",
  },
  {
    clave: "url",
    titulo: "Actualizar NEXT_PUBLIC_API_URL en Vercel",
    detalle: "Con la URL HTTPS real: https://mi-api.onrender.com/api",
    soloExterno: true,
    error: "❌ GET http://localhost:4000/api/productos net::ERR_CONNECTION_REFUSED",
    explicacion:
      "El frontend le sigue pidiendo a localhost:4000. Desde el celular, localhost es el celular: no hay ningún Express ahí. (Y además, una página https no puede pedirle nada a una dirección http.)",
  },
  {
    clave: "cors",
    titulo: "Actualizar CORS en Express",
    detalle: "Permitir el dominio nuevo: https://mi-app.vercel.app",
    soloExterno: true,
    error:
      "❌ Access to XMLHttpRequest at 'https://mi-api.onrender.com/api/productos' from origin 'https://mi-app.vercel.app' has been blocked by CORS policy",
    explicacion: "Express solo deja pasar a http://localhost:3000, como en la clase 9. Tu dominio de Vercel es un origen nuevo.",
  },
  {
    clave: "cookies",
    titulo: "Cookies HttpOnly: secure y sameSite",
    detalle: "secure: true (solo HTTPS) y el sameSite que corresponda",
    soloExterno: true,
    error: "❌ POST /api/login → 200 OK, pero GET /api/perfil → 401 Unauthorized",
    explicacion:
      "El login anduvo, pero el navegador no guardó la cookie: vercel.app y onrender.com son sitios distintos. Hace falta sameSite: \"none\" + secure: true (y algunos navegadores igual bloquean estas cookies «de terceros»: por eso conviene un subdominio propio, o todo en Next.js).",
  },
];

export default function ChecklistDemo() {
  const [arquitectura, setArquitectura] = useState<Arquitectura>("externo");
  const [hecho, setHecho] = useState<Record<Clave, boolean>>({ backend: false, url: false, cors: false, cookies: false });
  const [resultado, setResultado] = useState<null | { ok: true } | { ok: false; clave: Clave }>(null);

  const visibles = items.filter((i) => arquitectura === "externo" || !i.soloExterno);

  function alternar(clave: Clave) {
    setHecho((h) => ({ ...h, [clave]: !h[clave] }));
    setResultado(null);
  }

  function probar() {
    const falta = visibles.find((i) => !hecho[i.clave]);
    setResultado(falta ? { ok: false, clave: falta.clave } : { ok: true });
  }

  const fallo = resultado && !resultado.ok ? items.find((i) => i.clave === resultado.clave) : null;

  return (
    <div className="flex flex-col gap-6">
      {/* Elegir arquitectura */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["externo", "🅰️ Backend externo (Express)"],
            ["next", "🅱️ Todo en Next.js"],
          ] as const
        ).map(([valor, texto]) => (
          <button
            key={valor}
            onClick={() => {
              setArquitectura(valor);
              setResultado(null);
            }}
            className={`rounded-lg border-2 px-3 py-1.5 text-sm font-semibold ${
              arquitectura === valor ? "border-pink-600 bg-pink-50 text-pink-700" : "border-zinc-200 hover:border-pink-300"
            }`}
          >
            {texto}
          </button>
        ))}
      </div>

      {/* El diagrama */}
      <div className="flex flex-col items-stretch gap-2 rounded-xl bg-zinc-900 p-4 text-sm text-white md:flex-row md:items-center">
        <Caja icono="📱" titulo="Celular" sub="el usuario" />
        <Flecha estado={estadoFlecha(resultado, [])} />
        <Caja icono="▲" titulo="Next.js" sub="mi-app.vercel.app" />
        {arquitectura === "externo" && (
          <>
            <Flecha estado={estadoFlecha(resultado, ["url", "cors", "cookies"])} etiqueta="HTTPS · CORS · cookies" />
            <Caja icono="🏭" titulo="Express" sub="mi-api.onrender.com" />
          </>
        )}
        <Flecha estado={estadoFlecha(resultado, ["backend"])} />
        <Caja icono="🗄️" titulo="Base de datos" sub="Neon / Supabase / Atlas" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* El checklist */}
        <div className="flex flex-col gap-2">
          {visibles.map((item, i) => (
            <label
              key={item.clave}
              className={`flex cursor-pointer items-start gap-3 rounded-lg border-2 p-3 ${
                hecho[item.clave] ? "border-emerald-300 bg-emerald-50" : "border-zinc-200"
              }`}
            >
              <input
                type="checkbox"
                checked={hecho[item.clave]}
                onChange={() => alternar(item.clave)}
                className="mt-1 size-4 accent-emerald-600"
              />
              <span>
                <span className="block text-sm font-semibold">
                  {i + 1}. {item.titulo}
                </span>
                <span className="block text-xs text-zinc-600">{item.detalle}</span>
              </span>
            </label>
          ))}
          {arquitectura === "next" && (
            <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-950">
              🅱️ Con todo en Next.js (Route Handlers + Server Actions) <strong>te ahorrás</strong> el deploy del backend,
              el CORS y las cookies entre sitios: solo conectás Vercel con tu base de datos en la nube.
            </p>
          )}
          <button
            onClick={probar}
            className="mt-1 self-start rounded-lg bg-pink-600 px-3 py-2 text-sm font-semibold text-white hover:bg-pink-700 active:scale-95"
          >
            📱 Probar la app desde el celular
          </button>
        </div>

        {/* El resultado */}
        <div className="min-w-0">
          {!resultado && <p className="text-sm text-zinc-500">Tildá lo que ya hiciste y probá. El pedido frena en lo primero que falte.</p>}
          {resultado?.ok && (
            <div className="rounded-lg border-2 border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-950">
              <p className="text-base font-bold">✅ ¡Funciona en producción!</p>
              <p className="mt-1">
                {arquitectura === "externo"
                  ? "El celular le pide a Vercel, Vercel a Express (con HTTPS, CORS y la cookie bien configurados) y Express a la base de datos."
                  : "El celular le pide a Vercel, y Vercel (Route Handlers y Server Actions) habla directo con la base de datos."}
              </p>
            </div>
          )}
          {fallo && (
            <div className="rounded-lg border-2 border-red-300 bg-red-50 p-4 text-sm">
              <p className="font-mono text-xs break-words text-red-700">{fallo.error}</p>
              <p className="mt-2 text-red-950">{fallo.explicacion}</p>
              <p className="mt-2 font-semibold text-red-900">👉 Falta: {fallo.titulo}</p>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <CodeBlock title="Variables en Vercel (producción)">{`NEXT_PUBLIC_API_URL="https://mi-api.onrender.com/api"`}</CodeBlock>
        <CodeBlock title="CORS en Express (producción)">{`app.use(cors({
  origin: process.env.FRONTEND_URL, // tu dominio de Vercel
  credentials: true,
}));`}</CodeBlock>
      </div>

      <p className="rounded-xl bg-zinc-100 p-4 text-sm text-zinc-700">
        💸 <strong>Stack gratis típico para el portfolio:</strong> Next.js en Vercel + Express en Render o Railway +
        PostgreSQL en Neon o Supabase. O todo junto: Next.js en Vercel + Neon.
      </p>

      <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-950">
        🏘️ En tu compu, el frontend y el backend eran <strong>compañeros de cuarto</strong> (localhost). En producción se
        mudaron a <strong>barrios distintos</strong>: tenés que actualizar la dirección en el GPS (<code>.env</code>) y
        avisarle al portero del backend (CORS) cuál es tu nueva dirección.
      </p>
    </div>
  );
}

type EstadoFlecha = "neutro" | "ok" | "error";

// La flecha se pone roja si el problema está en ese tramo; verde si todo anduvo
function estadoFlecha(resultado: null | { ok: true } | { ok: false; clave: Clave }, claves: Clave[]): EstadoFlecha {
  if (!resultado) return "neutro";
  if (resultado.ok) return "ok";
  return claves.includes(resultado.clave) ? "error" : "neutro";
}

function Caja({ icono, titulo, sub }: { icono: string; titulo: string; sub: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 md:flex-col md:gap-0 md:text-center">
      <span className="text-xl">{icono}</span>
      <span>
        <span className="block font-semibold">{titulo}</span>
        <span className="block font-mono text-xs text-zinc-400">{sub}</span>
      </span>
    </div>
  );
}

function Flecha({ estado, etiqueta }: { estado: EstadoFlecha; etiqueta?: string }) {
  const color = estado === "ok" ? "text-emerald-400" : estado === "error" ? "text-red-400" : "text-zinc-500";
  return (
    <div className={`flex flex-1 items-center justify-center gap-2 font-bold md:flex-col md:gap-0 ${color}`}>
      <span className="md:hidden">{estado === "error" ? "✖ ↓" : estado === "ok" ? "✔ ↓" : "↓"}</span>
      <span className="hidden md:inline">{estado === "error" ? "━✖━▶" : estado === "ok" ? "━✔━▶" : "━━━▶"}</span>
      {etiqueta && <span className="text-[10px] font-normal text-zinc-400">{etiqueta}</span>}
    </div>
  );
}
