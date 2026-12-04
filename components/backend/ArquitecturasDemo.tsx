// components/backend/ArquitecturasDemo.tsx
//
// Sección 1 · Dos arquitecturas: Backend externo vs. Todo en Next.js
//
// Tres partes:
//   1) Las dos tarjetas de la slide, con el dibujo de cada arquitectura.
//   2) Casos reales: tocá cada tarjeta para ver qué arquitectura conviene y por qué.
//   3) Dónde vive cada cosa en ESTE proyecto (que hace las dos cosas a la vez).
//
// Ninguna opción es "mejor": depende del proyecto.

"use client";

import { useState } from "react";

type Opcion = "externo" | "next";

const casos: { emoji: string; que: string; opcion: Opcion; porque: string }[] = [
  {
    emoji: "🛍️",
    que: "Mercado Libre / PedidosYa",
    opcion: "externo",
    porque: "Una sola API alimenta a la web, a la app de Android/iOS y al panel interno. Además trabajan muchos equipos.",
  },
  {
    emoji: "📅",
    que: "Un SaaS de turnos para peluquerías",
    opcion: "next",
    porque: "Una sola web, un equipo chico y hay que salir rápido: un repo, un deploy, un solo lugar para mirar.",
  },
  {
    emoji: "🎨",
    que: "Tu portfolio con panel de admin",
    opcion: "next",
    porque: "El panel y la web son la misma app. Levantar un Express aparte sería trabajo de más.",
  },
  {
    emoji: "📱",
    que: "Una app de delivery con web y app móvil",
    opcion: "externo",
    porque: "La app móvil no puede usar tus Server Actions de Next.js: necesita una API REST que consuman todos.",
  },
  {
    emoji: "🚀",
    que: "El MVP de un e-commerce",
    opcion: "next",
    porque: "MVP = probar la idea rápido. Frontend + endpoints + base de datos en el mismo proyecto.",
  },
  {
    emoji: "🎓",
    que: "Tu proyecto final, si ya tenés el Express del módulo anterior",
    opcion: "externo",
    porque: "¡Reutilizalo! Next.js le pega con Axios. Y si arrancás de cero, también podés hacerlo todo en Next.",
  },
];

const opciones = {
  externo: { label: "🅰️ Backend externo", clases: "bg-sky-50 text-sky-900 border-sky-300" },
  next: { label: "🅱️ Todo en Next.js", clases: "bg-pink-50 text-pink-900 border-pink-300" },
} as const;

export default function ArquitecturasDemo() {
  const [abiertas, setAbiertas] = useState<number[]>([]);

  function toggle(i: number) {
    setAbiertas((prev) => (prev.includes(i) ? prev.filter((n) => n !== i) : [...prev, i]));
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Las dos tarjetas comparativas */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl border-2 border-sky-300 bg-sky-50/40 p-5">
          <p className="font-bold text-sky-900">🅰️ Opción A · Backend externo (separado)</p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold">
            <Caja color="bg-zinc-900 text-white">Next.js (frontend)<br /><span className="font-mono font-normal text-zinc-400">:3000</span></Caja>
            <Flecha texto="HTTP" />
            <Caja color="bg-emerald-700 text-white">Node / Express API<br /><span className="font-mono font-normal text-emerald-200">:4000</span></Caja>
            <Flecha />
            <Caja color="bg-amber-100 text-amber-900">🗄️ Base de datos</Caja>
          </div>
          <p className="mt-4 text-sm text-zinc-700">
            Ideal si la misma API la van a consumir <strong>una web, una app móvil o varios equipos</strong>.
          </p>
          <p className="mt-2 text-xs text-sky-900">
            🏭 Una <strong>fábrica central</strong> que le reparte comida a varios locales (web, app, terceros).
          </p>
        </div>

        <div className="rounded-xl border-2 border-pink-300 bg-pink-50/40 p-5">
          <p className="font-bold text-pink-900">🅱️ Opción B · Todo en Next.js (fullstack)</p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold">
            <Caja color="bg-zinc-900 text-white">
              Next.js (UI + API)
              <br />
              <span className="font-mono font-normal text-zinc-400">todo en :3000</span>
            </Caja>
            <Flecha />
            <Caja color="bg-amber-100 text-amber-900">🗄️ Base de datos</Caja>
          </div>
          <p className="mt-4 text-sm text-zinc-700">
            Ideal para <strong>MVPs, startups o proyectos rápidos</strong>: un solo repo, un solo deploy.
          </p>
          <p className="mt-2 text-xs text-pink-900">
            🍽️ Un <strong>restaurante con la cocina adentro</strong>: más simple, más rápido y un solo alquiler.
          </p>
        </div>
      </div>

      {/* Casos para dar vuelta */}
      <div>
        <p className="font-semibold">¿Qué arquitectura elegirías? Pensalo y tocá la tarjeta.</p>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {casos.map((caso, i) => {
            const abierta = abiertas.includes(i);
            const opcion = opciones[caso.opcion];
            return (
              <button
                key={caso.que}
                onClick={() => toggle(i)}
                className={`flex min-h-32 flex-col rounded-xl border-2 p-3 text-left text-sm transition ${
                  abierta ? opcion.clases : "border-zinc-200 bg-white hover:border-pink-300 hover:bg-pink-50/40"
                }`}
              >
                <span className="text-2xl">{caso.emoji}</span>
                <span className="mt-1 font-semibold text-zinc-900">{caso.que}</span>
                {abierta ? (
                  <>
                    <span className="mt-2 text-xs font-bold">{opcion.label}</span>
                    <span className="mt-1 text-xs text-zinc-700">{caso.porque}</span>
                  </>
                ) : (
                  <span className="mt-auto pt-2 text-xs text-zinc-400">Tocá para ver →</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Este proyecto */}
      <div className="rounded-xl bg-zinc-900 p-5 text-sm text-zinc-100">
        <p className="font-bold text-pink-300">¿Y este proyecto? ¡Hace las dos cosas!</p>
        <ul className="mt-2 space-y-1">
          <li>
            🅱️ <strong>Todo en Next.js:</strong> <code className="text-emerald-300">app/api/productos/route.ts</code> es un
            endpoint de verdad, adentro de la misma app (sección 4).
          </li>
          <li>
            🅰️ <strong>Backend externo:</strong> <code className="text-emerald-300">app/api/externo/productos/route.ts</code>{" "}
            hace de cuenta que es tu Express en <code>:4000</code>, para que veas CORS (sección 3).
          </li>
        </ul>
        <p className="mt-3 text-zinc-400">
          Hoy aprendés a trabajar con las dos, para que elijas la que mejor encaje en tu proyecto final.
        </p>
      </div>
    </div>
  );
}

function Caja({ color, children }: { color: string; children: React.ReactNode }) {
  return <div className={`rounded-lg px-3 py-2 text-center leading-tight ${color}`}>{children}</div>;
}

function Flecha({ texto }: { texto?: string }) {
  return (
    <span className="flex flex-col items-center text-zinc-400" aria-hidden>
      {texto && <span className="text-[10px] font-bold uppercase">{texto}</span>}
      <span className="text-lg leading-none">→</span>
    </span>
  );
}
