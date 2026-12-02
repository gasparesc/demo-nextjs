// components/estado-global/ZustandDemo.tsx
//
// Sección 7 · Zustand: el favorito actual.
//
// Parte 1 · El carrito en 10 líneas (store/useCartStore.ts).
//   Fijate que en este archivo NO hay ningún <Provider>: el "IconoCarrito" de arriba y los botones de
//   abajo usan el store directamente. Cualquier componente de la app podría hacerlo.
//
// Parte 2 · Suscripción selectiva (components/estado-global/useTiendaStore.ts).
//   Los MISMOS widgets de la sección 5, pero con Zustand. Cada uno pide UN dato con un selector y
//   solo se vuelve a dibujar si cambia ESE dato. Compará los contadores con los de la sección 5.

"use client";

import { useEffect, useState } from "react";
import CodeBlock from "@/components/estilos/CodeBlock";
import WidgetCard from "@/components/estado-global/WidgetCard";
import { useTiendaStore } from "@/components/estado-global/useTiendaStore";
import { ResetRendersButton, useRenderFlash } from "@/components/estado-global/useRenderFlash";
import { formatPrice, getProductById } from "@/lib/products";
import { useCartStore } from "@/store/useCartStore";

const productos = ["2", "3", "4"].map((id) => getProductById(id)!);

export default function ZustandDemo() {
  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-wrap gap-2">
        {["~1 KB", "Sin Provider", "Cero boilerplate"].map((badge) => (
          <span key={badge} className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
            ✓ {badge}
          </span>
        ))}
      </div>

      {/* Parte 1: el carrito en 10 líneas */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-3">
          <p className="font-semibold">Parte 1 · El carrito completo, en 10 líneas</p>
          <CodeBlock title="store/useCartStore.ts">{`import { create } from "zustand";

export const useCartStore = create((set) => ({
  items: [],
  addItem: (item) =>
    set((state) => ({ items: [...state.items, item] })),
  clear: () => set({ items: [] }),
}));`}</CodeBlock>
          <CodeBlock title="En cualquier componente (sin Provider)">{`const cantidad = useCartStore((state) => state.items.length);
const addItem = useCartStore((state) => state.addItem);`}</CodeBlock>
          <p className="text-sm text-zinc-600">
            Compará con <code>context/CartContext.tsx</code>: no hay <code>createContext</code>, ni Provider, ni custom
            hook aparte, y no hay que tocar <code>app/layout.tsx</code>. <code>create()</code> ya te devuelve el hook.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <IconoCarritoZustand />
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {productos.map((p) => (
              <BotonAgregarZustand key={p.id} productId={p.id} />
            ))}
          </div>
          <ResumenZustand />
          <p className="rounded-lg bg-zinc-50 p-3 text-xs text-zinc-600">
            Este carrito es <strong>otro</strong>, aparte del de la Navbar: lo que agregues acá no aparece en /cart. Es
            para comparar las dos herramientas.
          </p>
          <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">
            💳 <strong>Una billetera virtual:</strong> si Context es un grupo de WhatsApp ruidoso y Redux un banco con
            formularios, Zustand es la app del celular: transferís en 2 toques y solo te llegan las notificaciones de
            tus propios movimientos.
          </p>
        </div>
      </div>

      {/* Parte 2: suscripción selectiva */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-3">
          <p className="font-semibold">Parte 2 · Suscripción selectiva: los mismos widgets de la sección 5</p>
          <Controles />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Saludo />
            <BotonTema />
            <Idioma />
            <IconoCarrito />
            <Banner />
          </div>
        </div>
        <div className="flex flex-col gap-3 text-sm">
          <ol className="list-decimal space-y-1 pl-5 text-zinc-600">
            <li>
              Tocá <strong>+1 al carrito</strong>: ahora se ilumina <strong>solo</strong>{" "}
              <code>{"<IconoCarrito />"}</code>.
            </li>
            <li>
              <strong>Cambiar tema</strong> → solo <code>{"<BotonTema />"}</code>. Cada uno se entera únicamente de
              lo suyo.
            </li>
            <li>
              Prendé el <strong>modo WhatsApp</strong> 📱 y compará con la sección 5: acá los demás se quedan
              tranquilos.
            </li>
          </ol>
          <CodeBlock title="La clave: el selector">{`function Saludo() {
  // Pide SOLO el usuario
  const usuario = useTiendaStore((state) => state.usuario);
  return <p>Hola, {usuario}</p>;
}`}</CodeBlock>
          <p className="rounded-lg bg-amber-50 p-3 text-amber-900">
            ⚠️ Pedí <strong>de a un dato</strong>. Si escribís <code>useTiendaStore()</code> sin selector, te trae TODO
            el store y te volvés a dibujar con cualquier cambio, igual que con Context.
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Parte 1: tres componentes separados, sin Provider, que comparten el carrito ───

function IconoCarritoZustand() {
  const cantidad = useCartStore((state) => state.items.length);
  return (
    <div className="flex items-center justify-between rounded-lg bg-zinc-900 px-4 py-2 text-white">
      <span className="font-semibold">Leonida Store 🐻</span>
      <span className="rounded-full bg-emerald-500 px-2 py-0.5 text-xs font-bold text-zinc-950">🛒 {cantidad}</span>
    </div>
  );
}

function BotonAgregarZustand({ productId }: { productId: string }) {
  const addItem = useCartStore((state) => state.addItem);
  const producto = getProductById(productId)!;
  return (
    <button
      onClick={() => addItem(producto)}
      className="rounded-lg border border-zinc-200 p-3 text-left text-sm hover:border-emerald-400 hover:bg-emerald-50 active:scale-95"
    >
      <span className="block font-semibold">{producto.name}</span>
      <span className="text-zinc-500">{formatPrice(producto.price)}</span>
      <span className="mt-1 block text-xs font-semibold text-emerald-700">addItem() →</span>
    </button>
  );
}

function ResumenZustand() {
  const items = useCartStore((state) => state.items);
  const clear = useCartStore((state) => state.clear);
  const total = items.reduce((sum, item) => sum + item.price, 0);
  return (
    <div className="flex items-center justify-between gap-2 text-sm">
      <span>
        {items.length} {items.length === 1 ? "producto" : "productos"} · <strong>{formatPrice(total)}</strong>
      </span>
      <button onClick={clear} className="rounded-lg border border-zinc-300 px-3 py-1.5 hover:bg-zinc-100">
        Vaciar
      </button>
    </div>
  );
}

// ─── Parte 2: los widgets. Cada uno se suscribe a UN dato ───

function Controles() {
  // Las funciones nunca cambian, así que pedirlas no provoca re-renders
  const cambiarUsuario = useTiendaStore((s) => s.cambiarUsuario);
  const cambiarTema = useTiendaStore((s) => s.cambiarTema);
  const cambiarIdioma = useTiendaStore((s) => s.cambiarIdioma);
  const sumarAlCarrito = useTiendaStore((s) => s.sumarAlCarrito);
  const [modoMensajes, setModoMensajes] = useState(false);

  // "Modo WhatsApp": suma 1 al carrito cada medio segundo, mientras esté prendido
  useEffect(() => {
    if (!modoMensajes) return;
    const id = setInterval(sumarAlCarrito, 500);
    return () => clearInterval(id);
  }, [modoMensajes, sumarAlCarrito]);

  const boton = "rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium hover:bg-zinc-100 active:scale-95";
  return (
    <div className="flex flex-wrap gap-2">
      <button onClick={sumarAlCarrito} className={boton}>
        🛒 +1 al carrito
      </button>
      <button onClick={cambiarTema} className={boton}>
        🌙 Cambiar tema
      </button>
      <button onClick={cambiarIdioma} className={boton}>
        🌐 Cambiar idioma
      </button>
      <button onClick={cambiarUsuario} className={boton}>
        👤 Cambiar usuario
      </button>
      <button
        onClick={() => setModoMensajes(!modoMensajes)}
        className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${
          modoMensajes ? "bg-amber-500 text-white" : "bg-amber-100 text-amber-900 hover:bg-amber-200"
        }`}
      >
        📱 Modo WhatsApp: {modoMensajes ? "prendido" : "apagado"}
      </button>
      <ResetRendersButton />
    </div>
  );
}

function Saludo() {
  const { boxRef, countRef } = useRenderFlash();
  const usuario = useTiendaStore((state) => state.usuario);
  return <WidgetCard boxRef={boxRef} countRef={countRef} titulo="<Saludo />" valor={`👋 Hola, ${usuario}`} lee="usuario" />;
}

function BotonTema() {
  const { boxRef, countRef } = useRenderFlash();
  const tema = useTiendaStore((state) => state.tema);
  return <WidgetCard boxRef={boxRef} countRef={countRef} titulo="<BotonTema />" valor={tema === "claro" ? "☀️ claro" : "🌙 oscuro"} lee="tema" />;
}

function Idioma() {
  const { boxRef, countRef } = useRenderFlash();
  const idioma = useTiendaStore((state) => state.idioma);
  return <WidgetCard boxRef={boxRef} countRef={countRef} titulo="<Idioma />" valor={idioma === "es" ? "🌐 es" : "🌐 en"} lee="idioma" />;
}

function IconoCarrito() {
  const { boxRef, countRef } = useRenderFlash();
  const carrito = useTiendaStore((state) => state.carrito);
  return <WidgetCard boxRef={boxRef} countRef={countRef} titulo="<IconoCarrito />" valor={`🛒 ${carrito}`} lee="carrito" />;
}

function Banner() {
  const { boxRef, countRef } = useRenderFlash();
  return <WidgetCard boxRef={boxRef} countRef={countRef} titulo="<Banner />" valor="🌴 Ofertas" lee="nada" />;
}
