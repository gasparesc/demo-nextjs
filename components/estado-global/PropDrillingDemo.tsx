// components/estado-global/PropDrillingDemo.tsx
//
// Sección 1 · EL PROBLEMA: Prop Drilling (el "pasamanos" de props).
//
// Armamos el mismo árbol de componentes DOS veces:
//
//   <App>
//   ├── <Navbar>          ← muestra cuántos productos hay en el carrito
//   └── <Layout>
//       └── <ProductList>
//           └── <ProductCard>   (x2)
//               └── <BuyButton> ← el que agrega al carrito
//
// 1) CON PROPS: el carrito (useState) tiene que vivir en <App>, el único "pariente en común" de la
//    Navbar y del botón. Y para llegar hasta el botón, `cart` y `onAdd` bajan por Layout →
//    ProductList → ProductCard, que NO los usan: solo los pasan. Eso es el prop drilling.
//
// 2) CON CONTEXT: el carrito vive en un Provider y el botón y la Navbar se "conectan" directo.
//    Los del medio no reciben nada… y ni se enteran cuando cambia el carrito.
//
// Las cajas se iluminan de naranja cada vez que se vuelven a dibujar (re-render).

"use client";

import { createContext, useContext, useState, type RefObject } from "react";
import CodeBlock from "@/components/estilos/CodeBlock";
import { RenderCount, ResetRendersButton, useRenderFlash } from "@/components/estado-global/useRenderFlash";
import { formatPrice, getProductById, type Product } from "@/lib/products";

// Los 2 productos de la demo (salen de lib/products.ts, como en el resto de la tienda)
const demoProducts = [getProductById("2")!, getProductById("3")!];

type Mode = "props" | "context";

export default function PropDrillingDemo() {
  const [mode, setMode] = useState<Mode>("props");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-lg bg-zinc-100 p-1 text-sm font-medium">
          <button
            onClick={() => setMode("props")}
            className={`rounded-md px-3 py-1.5 ${mode === "props" ? "bg-white text-pink-700 shadow-sm" : "text-zinc-600"}`}
          >
            1. Pasando props 😩
          </button>
          <button
            onClick={() => setMode("context")}
            className={`rounded-md px-3 py-1.5 ${mode === "context" ? "bg-white text-pink-700 shadow-sm" : "text-zinc-600"}`}
          >
            2. Con Context 😎
          </button>
        </div>
        <ResetRendersButton />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        {/* key={mode}: al cambiar de modo, el árbol se crea de cero (y el carrito arranca vacío) */}
        <div key={mode}>{mode === "props" ? <DrillingApp /> : <ContextApp />}</div>

        <div className="flex flex-col gap-3 text-sm">
          {mode === "props" ? (
            <>
              <ol className="list-decimal space-y-1 pl-5 text-zinc-600">
                <li>
                  Tocá <strong>Comprar</strong> en una tarjeta: el numerito de la Navbar sube.
                </li>
                <li>
                  Mirá los destellos naranjas: se vuelven a dibujar <strong>todas</strong> las cajas, incluso{" "}
                  <code>Layout</code>, <code>ProductList</code> y <code>ProductCard</code>, que ni usan el carrito.
                </li>
                <li>
                  Las grises con ✗ son los «pasamanos»: reciben <code>cart</code> y <code>onAdd</code> solo para dárselos
                  al de abajo.
                </li>
              </ol>
              <CodeBlock title="Con props: bajan por TODOS los niveles">{`function App() {
  const [cart, setCart] = useState([]);
  const onAdd = (p) => setCart((prev) => [...prev, p]);

  return (
    <>
      <Navbar count={cart.length} />
      <Layout cart={cart} onAdd={onAdd} />
    </>
  );
}

// ✗ No lo usa: solo lo pasa
function Layout({ cart, onAdd }) {
  return <ProductList cart={cart} onAdd={onAdd} />;
}

// ✗ No lo usa: solo lo pasa
function ProductList({ cart, onAdd }) { ... }

// ✗ No lo usa: solo lo pasa
function ProductCard({ product, cart, onAdd }) { ... }

// ✓ ¡Por fin alguien lo usa!
function BuyButton({ product, cart, onAdd }) {
  return <button onClick={() => onAdd(product)}>Comprar</button>;
}`}</CodeBlock>
            </>
          ) : (
            <>
              <ol className="list-decimal space-y-1 pl-5 text-zinc-600">
                <li>
                  Tocá <strong>Comprar</strong> de nuevo: el numerito sube igual que antes.
                </li>
                <li>
                  Pero ahora solo se iluminan los que <strong>usan</strong> el carrito: la Navbar y los botones.
                </li>
                <li>
                  <code>Layout</code>, <code>ProductList</code> y <code>ProductCard</code> no reciben nada y se quedan
                  en 0. ¡Ni se enteraron!
                </li>
              </ol>
              <CodeBlock title="Con Context: cada uno se conecta directo">{`function App() {
  return (
    <CartProvider>  {/* el carrito vive acá adentro */}
      <Navbar />
      <Layout />
    </CartProvider>
  );
}

// Los del medio ya no reciben nada
function Layout() {
  return <ProductList />;
}

// El que lo necesita, lo pide
function BuyButton({ product }) {
  const { onAdd } = useCart();
  return <button onClick={() => onAdd(product)}>Comprar</button>;
}

function Navbar() {
  const { cart } = useCart();
  return <span>🛒 {cart.length}</span>;
}`}</CodeBlock>
            </>
          )}
        </div>
      </div>

      <p className="rounded-lg bg-zinc-50 p-3 text-sm text-zinc-700">
        🍿 <strong>La botella en el cine:</strong> pasarle una botella de agua a alguien de la última fila, de mano en
        mano, por 6 personas que ni tienen sed. Funciona… pero si mañana cambia quién la necesita, hay que reorganizar a
        toda la fila. Eso hace al código <strong>frágil</strong> y molesto de mantener.
      </p>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 1) CON PROPS
// ─────────────────────────────────────────────────────────────────────────────

function DrillingApp() {
  const { boxRef, countRef } = useRenderFlash();
  const [cart, setCart] = useState<Product[]>([]);
  const onAdd = (product: Product) => setCart((prev) => [...prev, product]);

  return (
    <TreeBox name="App" role="owner" note="acá vive el useState del carrito" boxRef={boxRef} countRef={countRef}>
      <DrillingNavbar count={cart.length} />
      <DrillingLayout cart={cart} onAdd={onAdd} />
    </TreeBox>
  );
}

type DrillProps = { cart: Product[]; onAdd: (product: Product) => void };

function DrillingNavbar({ count }: { count: number }) {
  const { boxRef, countRef } = useRenderFlash();
  return (
    <TreeBox name="Navbar" role="uses" props="count" boxRef={boxRef} countRef={countRef}>
      <CartBadge count={count} />
    </TreeBox>
  );
}

function DrillingLayout({ cart, onAdd }: DrillProps) {
  const { boxRef, countRef } = useRenderFlash();
  return (
    <TreeBox name="Layout" role="passes" props="cart, onAdd" boxRef={boxRef} countRef={countRef}>
      <DrillingProductList cart={cart} onAdd={onAdd} />
    </TreeBox>
  );
}

function DrillingProductList({ cart, onAdd }: DrillProps) {
  const { boxRef, countRef } = useRenderFlash();
  return (
    <TreeBox name="ProductList" role="passes" props="cart, onAdd" boxRef={boxRef} countRef={countRef}>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {demoProducts.map((product) => (
          <DrillingProductCard key={product.id} product={product} cart={cart} onAdd={onAdd} />
        ))}
      </div>
    </TreeBox>
  );
}

function DrillingProductCard({ product, cart, onAdd }: DrillProps & { product: Product }) {
  const { boxRef, countRef } = useRenderFlash();
  return (
    <TreeBox name="ProductCard" role="passes" props="cart, onAdd" boxRef={boxRef} countRef={countRef}>
      <ProductInfo product={product} />
      <DrillingBuyButton product={product} cart={cart} onAdd={onAdd} />
    </TreeBox>
  );
}

function DrillingBuyButton({ product, cart, onAdd }: DrillProps & { product: Product }) {
  const { boxRef, countRef } = useRenderFlash();
  const cuantos = cart.filter((p) => p.id === product.id).length;
  return (
    <TreeBox name="BuyButton" role="uses" props="cart, onAdd" boxRef={boxRef} countRef={countRef}>
      <BuyButtonUI cuantos={cuantos} onClick={() => onAdd(product)} />
    </TreeBox>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 2) CON CONTEXT (un contexto chiquito, solo para esta demo)
// ─────────────────────────────────────────────────────────────────────────────

const DemoCartContext = createContext<DrillProps | null>(null);

function DemoCartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Product[]>([]);
  const onAdd = (product: Product) => setCart((prev) => [...prev, product]);
  return <DemoCartContext.Provider value={{ cart, onAdd }}>{children}</DemoCartContext.Provider>;
}

function useDemoCart() {
  const context = useContext(DemoCartContext);
  if (!context) throw new Error("useDemoCart() se usó afuera de <DemoCartProvider>");
  return context;
}

function ContextApp() {
  const { boxRef, countRef } = useRenderFlash();
  return (
    <DemoCartProvider>
      <TreeBox name="App" role="free" note="ya no guarda nada: el estado vive en el Provider" boxRef={boxRef} countRef={countRef}>
        <ContextNavbar />
        <ContextLayout />
      </TreeBox>
    </DemoCartProvider>
  );
}

function ContextNavbar() {
  const { boxRef, countRef } = useRenderFlash();
  const { cart } = useDemoCart();
  return (
    <TreeBox name="Navbar" role="connects" boxRef={boxRef} countRef={countRef}>
      <CartBadge count={cart.length} />
    </TreeBox>
  );
}

function ContextLayout() {
  const { boxRef, countRef } = useRenderFlash();
  return (
    <TreeBox name="Layout" role="free" boxRef={boxRef} countRef={countRef}>
      <ContextProductList />
    </TreeBox>
  );
}

function ContextProductList() {
  const { boxRef, countRef } = useRenderFlash();
  return (
    <TreeBox name="ProductList" role="free" boxRef={boxRef} countRef={countRef}>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {demoProducts.map((product) => (
          <ContextProductCard key={product.id} product={product} />
        ))}
      </div>
    </TreeBox>
  );
}

function ContextProductCard({ product }: { product: Product }) {
  const { boxRef, countRef } = useRenderFlash();
  return (
    <TreeBox name="ProductCard" role="free" boxRef={boxRef} countRef={countRef}>
      <ProductInfo product={product} />
      <ContextBuyButton product={product} />
    </TreeBox>
  );
}

function ContextBuyButton({ product }: { product: Product }) {
  const { boxRef, countRef } = useRenderFlash();
  const { cart, onAdd } = useDemoCart();
  const cuantos = cart.filter((p) => p.id === product.id).length;
  return (
    <TreeBox name="BuyButton" role="connects" boxRef={boxRef} countRef={countRef}>
      <BuyButtonUI cuantos={cuantos} onClick={() => onAdd(product)} />
    </TreeBox>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Piezas visuales que comparten las dos versiones
// ─────────────────────────────────────────────────────────────────────────────

const roles = {
  owner: { box: "border-pink-400 bg-pink-50/60", chip: "bg-pink-600 text-white", label: "🏠 dueño del estado" },
  passes: { box: "border-dashed border-zinc-300 bg-zinc-50", chip: "bg-zinc-200 text-zinc-600", label: "✗ no lo usa, solo lo pasa" },
  uses: { box: "border-emerald-400 bg-white", chip: "bg-emerald-100 text-emerald-800", label: "✓ lo usa" },
  connects: { box: "border-sky-400 bg-white", chip: "bg-sky-100 text-sky-800", label: "📶 se conecta al contexto" },
  free: { box: "border-zinc-200 bg-white", chip: "bg-zinc-100 text-zinc-500", label: "no recibe nada" },
} as const;

function TreeBox({
  name,
  role,
  props,
  note,
  boxRef,
  countRef,
  children,
}: {
  name: string;
  role: keyof typeof roles;
  props?: string; // las props que recibe, para mostrarlas
  note?: string;
  boxRef: RefObject<HTMLDivElement | null>;
  countRef: RefObject<HTMLSpanElement | null>;
  children: React.ReactNode;
}) {
  const style = roles[role];
  return (
    <div ref={boxRef} className={`flex flex-col gap-2 rounded-lg border-2 p-2 sm:p-3 ${style.box}`}>
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        <code className="font-bold text-zinc-800">&lt;{name} /&gt;</code>
        <span className={`rounded-full px-2 py-0.5 font-medium ${style.chip}`}>{style.label}</span>
        <span className="ml-auto">
          <RenderCount countRef={countRef} />
        </span>
      </div>
      {props && <p className="font-mono text-[11px] text-zinc-500">props: {`{ ${props} }`}</p>}
      {note && <p className="text-[11px] text-zinc-500">{note}</p>}
      {children}
    </div>
  );
}

function CartBadge({ count }: { count: number }) {
  return (
    <p className="flex items-center justify-between rounded-md bg-zinc-900 px-3 py-1.5 text-sm text-white">
      <span className="font-semibold">Leonida Store</span>
      <span className="rounded-full bg-pink-600 px-2 py-0.5 text-xs font-bold">🛒 {count}</span>
    </p>
  );
}

function ProductInfo({ product }: { product: Product }) {
  return (
    <p className="text-xs">
      <span className="font-semibold">{product.name}</span>{" "}
      <span className="text-zinc-500">{formatPrice(product.price)}</span>
    </p>
  );
}

function BuyButtonUI({ cuantos, onClick }: { cuantos: number; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="rounded-md bg-pink-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-pink-700 active:scale-95"
    >
      Comprar {cuantos > 0 && `(${cuantos} en el carrito)`}
    </button>
  );
}
