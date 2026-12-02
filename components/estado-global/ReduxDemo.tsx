// components/estado-global/ReduxDemo.tsx
//
// Sección 6 · Redux Toolkit (RTK): el estándar corporativo.
//
// El flujo de Redux es estricto y siempre igual:
//   1. La UI dispara una ACCIÓN con dispatch(agregar(producto))
//   2. El REDUCER (adentro del slice) calcula el estado nuevo
//   3. El STORE se actualiza
//   4. La UI que lee ese dato (useSelector) se vuelve a dibujar
//
// Archivos de esta demo:
//   - redux/carritoSlice.ts → createSlice: estado inicial + reducers (+ el "libro de auditoría")
//   - redux/store.ts        → configureStore: junta los slices
//   - este archivo          → <Provider store={...}>, useSelector y useDispatch
//
// Redux también necesita un Provider. Acá envuelve solo esta sección (en una app real iría en el layout).

"use client";

import { useEffect, useRef, useState } from "react";
import { Provider, useDispatch, useSelector } from "react-redux";
import CodeBlock from "@/components/estilos/CodeBlock";
import { agregar, quitarUltimo, vaciar } from "@/components/estado-global/redux/carritoSlice";
import { makeStore, type AppDispatch, type RootState } from "@/components/estado-global/redux/store";
import { formatPrice, getProductById } from "@/lib/products";

// Versiones de useSelector y useDispatch que ya conocen los tipos de nuestro store (TypeScript)
const useAppSelector = useSelector.withTypes<RootState>();
const useAppDispatch = useDispatch.withTypes<AppDispatch>();

const productos = ["2", "3", "4"].map((id) => getProductById(id)!);

export default function ReduxDemo() {
  // Creamos el store UNA sola vez (la función que le pasamos a useState se ejecuta solo al principio)
  const [store] = useState(makeStore);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap gap-2">
        <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-800">
          ✨ Hoy se usa Redux Toolkit (RTK)
        </span>
        <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-semibold text-zinc-700">
          🚫 Nunca el Redux «viejo» de 2017
        </span>
      </div>

      <Provider store={store}>
        <TiendaRedux />
      </Provider>

      {/* El código, en el orden en que se escribe */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold">1. El slice: estado + reducers</p>
          <CodeBlock title="redux/carritoSlice.ts">{`import { createSlice } from "@reduxjs/toolkit";

export const carritoSlice = createSlice({
  name: "carrito",
  initialState: { items: [] },
  reducers: {
    agregar: (state, action) => {
      state.items.push(action.payload);
    },
    vaciar: (state) => {
      state.items = [];
    },
  },
});

export const { agregar, vaciar } =
  carritoSlice.actions;`}</CodeBlock>
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold">2. El store + el Provider</p>
          <CodeBlock title="redux/store.ts">{`import { configureStore } from "@reduxjs/toolkit";

export function makeStore() {
  return configureStore({
    reducer: {
      carrito: carritoSlice.reducer,
    },
  });
}`}</CodeBlock>
          <CodeBlock title="Envolver la app">{`"use client";
import { Provider } from "react-redux";

const [store] = useState(makeStore);

<Provider store={store}>
  {children}
</Provider>`}</CodeBlock>
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold">3. Leer y despachar en un componente</p>
          <CodeBlock title="Cualquier componente">{`import { useDispatch, useSelector } from "react-redux";
import { agregar } from "./carritoSlice";

function BotonComprar({ producto }) {
  const dispatch = useDispatch();
  return (
    <button
      onClick={() => dispatch(agregar(producto))}
    >
      Comprar
    </button>
  );
}

function IconoCarrito() {
  const cantidad = useSelector(
    (state) => state.carrito.items.length
  );
  return <span>🛒 {cantidad}</span>;
}`}</CodeBlock>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 text-sm">
          <p className="font-bold text-emerald-800">👍 Ventajas</p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-zinc-700">
            <li>Flujo estricto y predecible: siempre se sabe quién cambió qué.</li>
            <li>
              <strong>Redux DevTools</strong>: una extensión del navegador para ver cada acción, el estado antes y
              después, y hasta «viajar en el tiempo». Si la instalás, ya funciona con esta demo.
            </li>
            <li>Estructura muy ordenada para equipos grandes.</li>
          </ul>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 text-sm">
          <p className="font-bold text-amber-800">👎 Desventaja</p>
          <p className="mt-1 text-zinc-700">
            Más configuración inicial («boilerplate»): slice, store, Provider, hooks… Para un carrito chico es mucho.
            Pero en entrevistas y empresas grandes (bancos, fintechs, apps que tienen años) te lo van a preguntar.
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── La tienda: todo lo que está acá adentro puede usar useSelector y useDispatch ───

function TiendaRedux() {
  const dispatch = useAppDispatch();
  const items = useAppSelector((state) => state.carrito.items);
  const historial = useAppSelector((state) => state.historial);
  const ultimo = historial[0];

  // Cada vez que llega una acción nueva, iluminamos los 4 pasos del flujo, uno detrás del otro
  const flujoRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (historial.length === 0) return;
    flujoRef.current?.querySelectorAll("[data-paso]").forEach((nodo, i) => {
      nodo.animate(
        [
          { backgroundColor: "rgb(237 233 254)", transform: "scale(1)" },
          { backgroundColor: "rgb(196 181 253)", transform: "scale(1.06)" },
          { backgroundColor: "rgb(237 233 254)", transform: "scale(1)" },
        ],
        { duration: 450, delay: i * 300 },
      );
    });
  }, [historial.length]);

  const total = items.reduce((sum, item) => sum + item.precio, 0);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="flex flex-col gap-4">
        {/* La UI */}
        <div className="flex items-center justify-between rounded-lg bg-zinc-900 px-4 py-2 text-white">
          <span className="font-semibold">Banco Leonida 🏦</span>
          <span className="rounded-full bg-violet-500 px-2 py-0.5 text-xs font-bold">🛒 {items.length}</span>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {productos.map((p) => (
            <button
              key={p.id}
              onClick={() => dispatch(agregar({ id: p.id, nombre: p.name, precio: p.price }))}
              className="rounded-lg border border-zinc-200 p-3 text-left text-sm hover:border-violet-400 hover:bg-violet-50 active:scale-95"
            >
              <span className="block font-semibold">{p.name}</span>
              <span className="text-zinc-500">{formatPrice(p.price)}</span>
              <span className="mt-1 block text-xs font-semibold text-violet-700">dispatch(agregar) →</span>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <button
            onClick={() => dispatch(quitarUltimo())}
            className="rounded-lg border border-zinc-300 px-3 py-1.5 hover:bg-zinc-100"
          >
            dispatch(quitarUltimo())
          </button>
          <button onClick={() => dispatch(vaciar())} className="rounded-lg border border-zinc-300 px-3 py-1.5 hover:bg-zinc-100">
            dispatch(vaciar())
          </button>
          <span className="ml-auto font-semibold">Total: {formatPrice(total)}</span>
        </div>

        {/* El flujo, con la última acción */}
        <div ref={flujoRef} className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
          <PasoFlujo numero={1} titulo="UI" detalle="tocaste un botón" />
          <PasoFlujo numero={2} titulo="dispatch(acción)" detalle={ultimo ? ultimo.type : "—"} />
          <PasoFlujo numero={3} titulo="Reducer / Slice" detalle="calcula el estado nuevo" />
          <PasoFlujo numero={4} titulo="Store" detalle={`items: ${items.length}`} />
        </div>
        <p className="text-center text-xs text-zinc-500">…y el Store avisa a la UI, que se vuelve a dibujar ↺</p>
      </div>

      <div className="flex flex-col gap-3 text-sm">
        <p className="rounded-lg bg-violet-50 p-3 text-violet-900">
          🏦 <strong>Un banco súper estricto:</strong> no podés meter la mano en la caja. Llenás una orden formal (
          <strong>acción</strong>), se la das al cajero (<strong>reducer</strong>) y recién ahí se actualiza tu cuenta (
          <strong>store</strong>), quedando todo <strong>auditado</strong>.
        </p>
        <div className="rounded-lg border border-zinc-200">
          <p className="border-b border-zinc-200 bg-zinc-50 px-3 py-2 font-semibold">
            📒 Libro de auditoría (cada acción que llegó al store)
          </p>
          <ul className="max-h-56 overflow-y-auto font-mono text-xs">
            {historial.length === 0 && <li className="px-3 py-3 text-zinc-400">Todavía no hubo movimientos.</li>}
            {historial.map((m) => (
              <li key={m.numero} className="border-t border-zinc-100 px-3 py-1.5 first:border-t-0">
                <span className="text-zinc-400">#{m.numero}</span>{" "}
                <span className="font-semibold text-violet-700">{m.type}</span>{" "}
                <span className="break-all text-zinc-500">{m.payload}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-zinc-600">
          Fijate el <code>type</code> de cada acción: <code>&quot;carrito/agregar&quot;</code> es el{" "}
          <code>name</code> del slice + el nombre del reducer. Y el <code>payload</code> es lo que le pasaste:{" "}
          <code>agregar(producto)</code>.
        </p>
      </div>
    </div>
  );
}

function PasoFlujo({ numero, titulo, detalle }: { numero: number; titulo: string; detalle: string }) {
  return (
    <div data-paso className="flex flex-col rounded-lg border border-violet-200 bg-violet-50 p-2">
      <span className="font-bold text-violet-900">
        {numero}. {titulo}
      </span>
      <span className="break-all font-mono text-[11px] text-violet-700">{detalle}</span>
    </div>
  );
}
