// app/cart/page.tsx  →  URL: /cart
//
// La página del carrito. Hasta la clase 7 mostraba siempre los mismos productos (datos fijos).
// Desde la clase 8 muestra lo que agregaste de verdad: los datos salen del carrito GLOBAL.
//
// Esta página sigue siendo un Server Component. La parte que lee el carrito (que vive en el
// navegador) está en un Client Component aparte: components/CartView.tsx.
// Es el patrón de siempre: dejamos en el cliente solo lo que lo necesita.

import CartView from "@/components/CartView";

export default function CartPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold">Tu carrito</h1>
      <p className="mt-1 text-zinc-600">
        Lo que agregues desde <strong>Productos</strong> aparece acá, y el numerito de la Navbar se actualiza solo.
      </p>
      <CartView />
    </div>
  );
}
