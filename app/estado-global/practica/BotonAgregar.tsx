// app/estado-global/practica/BotonAgregar.tsx
//
// 🧩 PRÁCTICA (clase 8): el botón "Agregar" de cada producto.
// Lleva "use client" porque tiene un onClick (y en el PASO 3 va a usar un hook).

"use client";

import type { Product } from "@/lib/products";

// PASO 3 · Importá tu custom hook:
// import { useCarrito } from "./CarritoContext";

export default function BotonAgregar({ producto }: { producto: Product }) {
  // PASO 3 · Sacá la función del carrito global:
  // const { agregarAlCarrito } = useCarrito();

  function handleClick() {
    // PASO 3 · Reemplazá este console.log por: agregarAlCarrito(producto);
    console.log("Todavía no hago nada con:", producto.name);
  }

  return (
    <button
      onClick={handleClick}
      className="w-full rounded-lg bg-pink-600 px-4 py-2 text-sm font-semibold text-white hover:bg-pink-700 active:scale-95"
    >
      Agregar
    </button>
  );
}
