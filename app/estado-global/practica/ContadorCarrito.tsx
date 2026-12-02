// app/estado-global/practica/ContadorCarrito.tsx
//
// 🧩 PRÁCTICA (clase 8): el contador del carrito, en el encabezado de la tienda.
// Está en el layout, lejos de los botones: no hay forma fácil de pasarle props.
// Lleva "use client" porque en el PASO 4 va a usar un hook.

"use client";

// PASO 4 · Importá tu custom hook:
// import { useCarrito } from "./CarritoContext";

export default function ContadorCarrito() {
  // PASO 4 · Leé el carrito global:
  // const { items } = useCarrito();

  // PASO 4 · Reemplazá el 0 por items.length
  const cantidad = 0;

  return (
    <span className="rounded-full bg-pink-600 px-3 py-1 text-sm font-bold">
      🛒 {cantidad}
    </span>
  );
}
