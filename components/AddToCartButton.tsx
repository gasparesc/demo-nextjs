// components/AddToCartButton.tsx
//
// Botón "Agregar al carrito".
//
// Clase 5 · CLASES CONDICIONALES. El color del botón depende de dos cosas:
//   - el stock del producto: si es 0 → gris, deshabilitado y con cursor-not-allowed.
//   - el estado `added` (useState): después de hacer clic → verde por 2 segundos.
// Para meter lógica de JavaScript dentro del className usamos un template literal
// (comillas invertidas ``) y el operador ternario: condición ? "clases si sí" : "clases si no".
//
// Clase 8 · ESTADO GLOBAL. Ahora el botón además AGREGA el producto al carrito de verdad.
// Fijate que no recibe ninguna función por props: la saca directo del carrito global con useCart().
// Y el numerito de la Navbar se actualiza solo, aunque la Navbar esté lejísimos de este botón.
//
// Ojo con los dos estados que conviven acá:
//   - `added` es estado LOCAL: solo le importa a este botón (el verde de 2 segundos).
//   - el carrito es estado GLOBAL: lo comparten el botón, la Navbar y la página /cart.

"use client";

import { useState } from "react";
import { useCart } from "@/context/CartContext";
import type { Product } from "@/lib/products";

export default function AddToCartButton({ product }: { product: Product }) {
  const [added, setAdded] = useState(false);
  const { addToCart } = useCart();
  const hasStock = product.stock > 0;

  function handleClick() {
    addToCart(product); // ← el estado global
    setAdded(true); // ← el estado local
    setTimeout(() => setAdded(false), 2000);
  }

  // Elegimos las clases de color según el caso.
  // ⚠️ Siempre escribí la clase COMPLETA ("bg-gray-400"), nunca armada a pedazos
  // (`bg-${color}-400`): Tailwind solo genera las clases que encuentra escritas enteras.
  let colorClasses = "bg-pink-600 text-white hover:bg-pink-700 active:scale-95";
  if (!hasStock) colorClasses = "bg-gray-400 text-gray-100 cursor-not-allowed";
  else if (added) colorClasses = "bg-emerald-600 text-white";

  return (
    <button
      onClick={handleClick}
      disabled={!hasStock}
      className={`w-full rounded-lg px-4 py-2 text-sm font-semibold transition ${colorClasses}`}
    >
      {!hasStock ? "Sin stock" : added ? "¡Agregado! ✓" : "Agregar al carrito"}
    </button>
  );
}
