// components/estado-global/ProviderTrickDemo.tsx
//
// Sección 4 · Context API en Next.js App Router: el truco del Provider.
//
// La duda clásica: "si envuelvo app/layout.tsx con <CartProvider> (que es 'use client'),
// ¿toda mi app se vuelve Client Component?". ¡NO!
//
// El límite del cliente aplica a lo que IMPORTÁS adentro de un archivo "use client",
// NO a lo que le pasás por la prop {children}.
//
// Este archivo es un Server Component (no tiene "use client") y lo demuestra en vivo:
// le pasa <ServerProof /> (Server Component) como children a <ClientShell /> (Client Component).

import { connection } from "next/server";
import CodeBlock from "@/components/estilos/CodeBlock";
import ClientShell from "@/components/estado-global/ClientShell";

export default function ProviderTrickDemo() {
  return (
    <div className="flex flex-col gap-8">
      {/* Los dos archivos reales, lado a lado */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <p className="flex flex-wrap items-center gap-2 text-sm font-semibold">
            <span className="rounded bg-sky-600 px-2 py-0.5 text-xs text-white">&quot;use client&quot;</span>
            context/CartContext.tsx
          </p>
          <CodeBlock title="context/CartContext.tsx (resumido)">{`"use client";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  // addToCart, removeFromCart, clearCart...

  return (
    <CartContext.Provider value={{ items, addToCart }}>
      {children}
    </CartContext.Provider>
  );
}`}</CodeBlock>
        </div>
        <div className="flex flex-col gap-2">
          <p className="flex flex-wrap items-center gap-2 text-sm font-semibold">
            <span className="rounded bg-emerald-600 px-2 py-0.5 text-xs text-white">Server Component</span>
            app/layout.tsx
          </p>
          <CodeBlock title="app/layout.tsx (resumido)">{`import { CartProvider } from "@/context/CartContext";

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <CartProvider>
          <Navbar />
          <main>{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}`}</CodeBlock>
        </div>
      </div>

      <p className="rounded-xl border-2 border-emerald-400 bg-emerald-50 p-4 text-center font-semibold text-emerald-800">
        ✅ ¡Todo lo que entra por {"{children}"} sigue siendo Server Component!
      </p>

      {/* El árbol real de la tienda, con colores */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div>
          <p className="mb-2 text-sm font-semibold">Así queda el árbol de /products en esta app</p>
          <div className="rounded-xl bg-zinc-900 p-4 font-mono text-xs leading-7 text-zinc-100">
            <Nodo tipo="server" nombre="RootLayout" archivo="app/layout.tsx" nivel={0} />
            <Nodo tipo="client" nombre="CartProvider" archivo="context/CartContext.tsx" nivel={1} />
            <Nodo tipo="client" nombre="Navbar" archivo="useCart() → el numerito" nivel={2} />
            <Nodo tipo="server" nombre="ProductsPage" archivo="llega por {children}" nivel={2} />
            <Nodo tipo="server" nombre="ProductCard" archivo="components/ProductCard.tsx" nivel={3} />
            <Nodo tipo="client" nombre="AddToCartButton" archivo="useCart() → addToCart" nivel={4} />
            <Nodo tipo="server" nombre="Footer" archivo="components/Footer.tsx" nivel={2} />
          </div>
          <p className="mt-2 flex flex-wrap gap-3 text-xs text-zinc-600">
            <span>
              <span className="text-emerald-600">■</span> Server Component
            </span>
            <span>
              <span className="text-sky-600">■</span> Client Component
            </span>
          </p>
        </div>
        <div className="flex flex-col gap-3 text-sm text-zinc-700">
          <p>
            Fijate: <code>ProductsPage</code> y <code>ProductCard</code> están <strong>adentro</strong> de{" "}
            <code>CartProvider</code> y aun así siguen en el servidor. Recién <code>AddToCartButton</code>, que tiene su
            propio <code>&quot;use client&quot;</code>, corre en el navegador.
          </p>
          <p>
            ¿Por qué? Porque <code>CartContext.tsx</code> nunca <strong>importa</strong> a esas páginas: las recibe ya
            preparadas por el servidor, en la prop <code>children</code>, y solo las acomoda en su lugar.
          </p>
          <p className="rounded-lg bg-zinc-50 p-3">
            📦 <strong>Una caja transparente:</strong> el Provider envuelve a tus páginas. Que la caja sea «de cliente»
            no transforma lo que metiste adentro: tus páginas siguen cocinándose en el servidor.
          </p>
        </div>
      </div>

      {/* La prueba en vivo */}
      <div className="rounded-xl border border-zinc-200 p-5">
        <p className="font-semibold">🧪 La prueba: un Server Component adentro de un Client Component</p>
        <div className="mt-3 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ClientShell>
            <ServerProof />
          </ClientShell>
          <div className="flex flex-col gap-3 text-sm">
            <ol className="list-decimal space-y-1 pl-5 text-zinc-600">
              <li>
                La caja celeste es un Client Component (tiene un <code>useState</code>). La verde es un Server Component
                que le pasamos por <code>children</code>.
              </li>
              <li>
                La verde muestra la versión de <strong>Node.js</strong>: eso existe solo en el servidor. En el navegador,{" "}
                <code>process.version</code> no existe.
              </li>
              <li>
                Tocá el botón varias veces: el Client Component se vuelve a dibujar, pero la hora de la caja verde{" "}
                <strong>no cambia</strong>. El navegador nunca ejecuta ese código: solo muestra lo que mandó el servidor.
              </li>
            </ol>
            <CodeBlock title="components/estado-global/ProviderTrickDemo.tsx">{`<ClientShell>     {/* "use client" */}
  <ServerProof /> {/* Server Component */}
</ClientShell>`}</CodeBlock>
          </div>
        </div>
      </div>

      {/* Lo que NO hay que hacer */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold text-red-700">❌ Así SÍ se vuelve cliente</p>
          <CodeBlock title="components/Wrapper.tsx">{`"use client";

// Importado ADENTRO de un archivo "use client":
// ProductCard pasa a correr en el navegador
import ProductCard from "@/components/ProductCard";

export default function Wrapper({ product }) {
  return <ProductCard product={product} />;
}`}</CodeBlock>
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold text-emerald-700">✅ Así sigue en el servidor</p>
          <CodeBlock title="components/Wrapper.tsx">{`"use client";

// No importa nada: lo recibe por children
export default function Wrapper({ children }) {
  return <div>{children}</div>;
}

// Y desde un Server Component:
// <Wrapper><ProductCard product={p} /></Wrapper>`}</CodeBlock>
        </div>
      </div>
    </div>
  );
}

// Un Server Component que SOLO puede existir en el servidor
async function ServerProof() {
  await connection(); // "dibujame en cada visita" (si no, Next.js la armaría una sola vez, al compilar)
  const hora = new Date().toLocaleTimeString("es-AR", { timeZone: "America/Argentina/Buenos_Aires" });

  return (
    <div className="rounded-lg border-2 border-emerald-400 bg-emerald-50 p-3 text-sm text-emerald-900">
      <p className="font-bold">🟢 Server Component (llegó por children)</p>
      <p className="mt-1">
        Me dibujó el servidor a las <strong className="font-mono">{hora}</strong>, con Node.js{" "}
        <strong className="font-mono">{process.version}</strong>.
      </p>
    </div>
  );
}

// Una línea del árbol: verde si es Server Component, celeste si es Client Component
function Nodo({
  tipo,
  nombre,
  archivo,
  nivel,
}: {
  tipo: "server" | "client";
  nombre: string;
  archivo: string;
  nivel: number;
}) {
  // Escribimos cada clase completa (pl-0, pl-4...) para que Tailwind las encuentre
  const sangrias = ["pl-0", "pl-4", "pl-8", "pl-12", "pl-16"];
  return (
    <p className={`${sangrias[nivel]} truncate`}>
      {nivel > 0 && <span className="text-zinc-500">└ </span>}
      <span className={tipo === "server" ? "text-emerald-400" : "text-sky-400"}>&lt;{nombre}&gt;</span>{" "}
      <span className="text-zinc-500">{archivo}</span>
    </p>
  );
}
