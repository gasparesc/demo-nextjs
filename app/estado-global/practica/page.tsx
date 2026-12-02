// app/estado-global/practica/page.tsx  →  URL: /estado-global/practica
//
// 🧩 PRÁCTICA EN VIVO (clase 8): un carrito de compras GLOBAL.
//
// Hoy el botón "Agregar" no hace nada y el contador de arriba siempre dice 0.
// La idea es conectarlos con Context API siguiendo los pasos marcados con "PASO", EN ORDEN.
// Guardá después de cada uno y mirá el navegador: la página tiene que seguir funcionando.
//
//   PASO 1 · Crear CarritoContext.tsx (en esta misma carpeta)  → ver README-CLASE-08.md
//   PASO 2 · Envolver con <CarritoProvider>                     → layout.tsx
//   PASO 3 · Conectar el botón "Agregar"                         → BotonAgregar.tsx
//   PASO 4 · Mostrar la cantidad en el encabezado                → ContadorCarrito.tsx
//   PASO 5 · (Bonus) El mismo carrito con Zustand, sin Provider  → ver README-CLASE-08.md
//
// ¿Te trabaste? La versión terminada es la tienda de verdad: context/CartContext.tsx,
// app/layout.tsx, components/AddToCartButton.tsx y components/Navbar.tsx.
//
// Esta página es un Server Component y NO hay que tocarla: fijate que, aunque el carrito sea
// global, los productos se siguen armando en el servidor.

import BotonAgregar from "./BotonAgregar";
import { formatPrice, getProducts } from "@/lib/products";

export default function PracticaPage() {
  const productos = getProducts().slice(0, 6);

  return (
    <div>
      <h1 className="text-2xl font-bold">Práctica: carrito de compras global</h1>
      <p className="mt-1 text-zinc-600">
        Tocá «Agregar» y mirá el contador de arriba. Por ahora no pasa nada: seguí los pasos en{" "}
        <code>README-CLASE-08.md</code>.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {productos.map((producto) => (
          <article key={producto.id} className="flex flex-col rounded-xl border border-zinc-200 bg-white p-4">
            <span className="text-xs font-medium uppercase text-pink-600">{producto.category}</span>
            <h2 className="mt-1 font-semibold">{producto.name}</h2>
            <p className="mt-auto pt-3 text-lg font-bold">{formatPrice(producto.price)}</p>
            <div className="mt-3">
              <BotonAgregar producto={producto} />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
