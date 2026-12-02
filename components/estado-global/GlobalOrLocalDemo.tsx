// components/estado-global/GlobalOrLocalDemo.tsx
//
// Sección 2 · ¿Qué es el estado global y qué va ahí?
//
// Dos partes:
//   1) Casos de la vida real: tocá cada tarjeta para ver dónde lo guardaríamos y por qué.
//   2) Un experimento con el carrito DE VERDAD (el de la Navbar) contra un input con useState:
//      el estado global sobrevive cuando cambiás de página; el local, no.
//
// Regla de oro: ¡no metas TODO en el estado global! Solo lo que comparten componentes lejanos.

"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { getProductById } from "@/lib/products";

type Destino = "global" | "local" | "servidor";

const casos: { emoji: string; que: string; destino: Destino; porque: string }[] = [
  {
    emoji: "🛒",
    que: "El carrito de compras",
    destino: "global",
    porque: "Lo usan la Navbar (el numerito), cada tarjeta de producto y la página /cart. Están lejísimos entre sí.",
  },
  {
    emoji: "👤",
    que: "El usuario logueado",
    destino: "global",
    porque: "La Navbar muestra tu nombre, el checkout necesita tu email, el perfil tus datos… lo pide media app.",
  },
  {
    emoji: "🌙",
    que: "El tema claro / oscuro",
    destino: "global",
    porque: "Cambia los colores de TODA la app. Y cambia muy de vez en cuando: ideal para Context.",
  },
  {
    emoji: "🌐",
    que: "El idioma (español / inglés)",
    destino: "global",
    porque: "Todos los textos de todas las páginas dependen de él.",
  },
  {
    emoji: "⌨️",
    que: "Lo que escribís en el buscador",
    destino: "local",
    porque: "Solo le importa al input (y como mucho a la lista que está al lado). Cambia en cada tecla: ¡ni loco lo hacés global!",
  },
  {
    emoji: "🪟",
    que: "Si un modal está abierto o cerrado",
    destino: "local",
    porque: "Lo usa solo el componente del modal y su botón. Es el clásico error junior: meter un isModalOpen en el estado global.",
  },
  {
    emoji: "📋",
    que: "Si el menú desplegable está abierto",
    destino: "local",
    porque: "Otro useState de toda la vida: nadie más en la app necesita saberlo.",
  },
  {
    emoji: "📦",
    que: "La lista de productos de la API",
    destino: "servidor",
    porque: "En Next.js la pide directo un Server Component con fetch (clase 6). No hace falta guardarla en el navegador.",
  },
];

const destinos = {
  global: { label: "🌍 Estado global", clases: "bg-emerald-50 text-emerald-800 border-emerald-300" },
  local: { label: "🏠 Estado local (useState)", clases: "bg-red-50 text-red-800 border-red-300" },
  servidor: { label: "🖥️ Ni uno ni otro: Server Component", clases: "bg-sky-50 text-sky-800 border-sky-300" },
} as const;

export default function GlobalOrLocalDemo() {
  // Estado LOCAL: qué tarjetas ya diste vuelta. Solo le importa a esta sección.
  const [abiertas, setAbiertas] = useState<number[]>([]);

  function toggle(i: number) {
    setAbiertas((prev) => (prev.includes(i) ? prev.filter((n) => n !== i) : [...prev, i]));
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Las dos cajas de la slide */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl border-2 border-emerald-300 bg-emerald-50/50 p-4">
          <p className="font-bold text-emerald-800">✅ SÍ va en el estado global</p>
          <p className="mt-1 text-sm text-zinc-700">
            Lo que comparten muchos componentes lejanos entre sí: carrito, usuario logueado, tema, idioma.
          </p>
          <p className="mt-3 text-sm text-emerald-900">
            🧊 <strong>La heladera de tu casa:</strong> ahí va la leche y la comida que usa toda la familia.
          </p>
        </div>
        <div className="rounded-xl border-2 border-red-300 bg-red-50/50 p-4">
          <p className="font-bold text-red-800">🚫 NO, dejalo en estado local</p>
          <p className="mt-1 text-sm text-zinc-700">
            Lo que usa un solo componente: un input, un modal abierto o cerrado, un menú desplegable. Y los datos del
            servidor, que ya los pide un Server Component.
          </p>
          <p className="mt-3 text-sm text-red-900">
            🛏️ <strong>Tu mesita de luz:</strong> tus anteojos y tu cargador. Nadie más los necesita.
          </p>
        </div>
      </div>

      {/* Casos para dar vuelta */}
      <div>
        <p className="font-semibold">¿Dónde lo guardarías? Pensalo y tocá la tarjeta para ver la respuesta.</p>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {casos.map((caso, i) => {
            const abierta = abiertas.includes(i);
            const destino = destinos[caso.destino];
            return (
              <button
                key={caso.que}
                onClick={() => toggle(i)}
                className={`flex min-h-36 flex-col rounded-xl border-2 p-3 text-left text-sm transition ${
                  abierta ? destino.clases : "border-zinc-200 bg-white hover:border-pink-300 hover:bg-pink-50/40"
                }`}
              >
                <span className="text-2xl">{caso.emoji}</span>
                <span className="mt-1 font-semibold text-zinc-900">{caso.que}</span>
                {abierta ? (
                  <>
                    <span className="mt-2 text-xs font-bold">{destino.label}</span>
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

      {/* Las 3 preguntas para decidir */}
      <div className="rounded-xl bg-zinc-900 p-5 text-sm text-zinc-100">
        <p className="font-bold text-pink-300">Antes de hacer algo global, preguntate:</p>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          <li>
            ¿Lo usan <strong>varios componentes lejanos</strong> entre sí? (Si son padre e hijo, alcanza con una prop.)
          </li>
          <li>
            ¿Tiene que <strong>sobrevivir</strong> cuando el usuario cambia de página?
          </li>
          <li>
            ¿Viene del <strong>servidor</strong>? Entonces pedilo en un Server Component y listo.
          </li>
        </ol>
        <p className="mt-3 text-zinc-400">
          Si contestaste «no» a las dos primeras, es estado local. Gracias a los Server Components, en Next.js moderno el
          estado global del navegador es mucho más chico que antes.
        </p>
      </div>

      <ExperimentoNavegacion />
    </div>
  );
}

// El experimento: un estado local y el carrito global, lado a lado
function ExperimentoNavegacion() {
  const [texto, setTexto] = useState(""); // LOCAL: vive y muere con este componente
  const { totalItems, addToCart } = useCart(); // GLOBAL: vive en app/layout.tsx
  const remera = getProductById("2")!;

  return (
    <div className="rounded-xl border border-zinc-200 p-5">
      <p className="font-semibold">🧪 Experimento: ¿qué pasa cuando cambiás de página?</p>
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-lg bg-red-50/60 p-4">
          <p className="text-sm font-bold text-red-800">🏠 Estado local (useState)</p>
          <label htmlFor="experimento-texto" className="mt-2 block text-sm text-zinc-700">
            Escribí cualquier cosa:
          </label>
          <input
            id="experimento-texto"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Vice City 1986"
            className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm"
          />
        </div>
        <div className="rounded-lg bg-emerald-50/60 p-4">
          <p className="text-sm font-bold text-emerald-800">🌍 Estado global (el carrito de la Navbar)</p>
          <p className="mt-2 text-sm text-zinc-700">
            En el carrito hay <strong>{totalItems}</strong> {totalItems === 1 ? "producto" : "productos"}.
          </p>
          <button
            onClick={() => addToCart(remera)}
            className="mt-2 rounded-lg bg-pink-600 px-3 py-2 text-sm font-semibold text-white hover:bg-pink-700 active:scale-95"
          >
            Agregar «{remera.name}»
          </button>
        </div>
      </div>
      <ol className="mt-4 list-decimal space-y-1 pl-5 text-sm text-zinc-600">
        <li>Escribí algo en el input y agregá la remera un par de veces (mirá el numerito de la Navbar).</li>
        <li>
          Andá a{" "}
          <Link href="/products" className="font-medium text-pink-700 hover:underline">
            Productos
          </Link>{" "}
          con la Navbar y volvé a esta página.
        </li>
        <li>
          El texto <strong>se perdió</strong> (el componente se desarmó al irte). El carrito <strong>sigue ahí</strong>:
          vive en el layout, que no se desarma al navegar.
        </li>
        <li>
          Ahora recargá con F5: se pierden <strong>los dos</strong>. El estado global vive en la memoria del navegador,
          no en una base de datos.
        </li>
      </ol>
    </div>
  );
}
