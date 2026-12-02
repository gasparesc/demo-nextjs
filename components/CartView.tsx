// components/CartView.tsx
//
// El contenido de /cart: la lista de productos, el total y los botones para quitar y vaciar.
//
// Clase 8 · Todo sale del carrito GLOBAL con useCart(). Fijate que este componente y el botón
// "Agregar al carrito" están en páginas DISTINTAS y nunca se pasan props: los dos se conectan
// al mismo contexto (context/CartContext.tsx).
//
// Probalo: agregá productos en /products, venite acá, quitá uno y mirá cómo baja el numerito
// de la Navbar. Si recargás la página (F5) el carrito se vacía: vive en la memoria del navegador.

"use client";

import Link from "next/link";
import ProductImage from "@/components/ProductImage";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/products";

export default function CartView() {
  const { items, totalItems, totalPrice, removeFromCart, clearCart } = useCart();

  if (items.length === 0) {
    return (
      <div className="mt-6 rounded-xl border border-dashed border-zinc-300 bg-white p-10 text-center">
        <p className="text-4xl">🛒</p>
        <p className="mt-2 font-semibold">Tu carrito está vacío</p>
        <p className="mt-1 text-sm text-zinc-500">Agregá algo desde la tienda y volvé.</p>
        <Link
          href="/products"
          className="mt-4 inline-block rounded-lg bg-pink-600 px-5 py-2.5 font-semibold text-white hover:bg-pink-700"
        >
          Ver productos →
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-3">
      <ul className="flex flex-col gap-3 lg:col-span-2">
        {items.map(({ product, quantity }) => (
          <li
            key={product.id}
            className="flex items-center gap-4 rounded-xl border border-zinc-200 bg-white p-4"
          >
            <span className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-zinc-100">
              <ProductImage product={product} sizes="80px" />
            </span>
            <div className="flex-1">
              <Link href={`/products/${product.id}`} className="font-semibold hover:text-pink-700">
                {product.name}
              </Link>
              <p className="text-sm text-zinc-500">Cantidad: {quantity}</p>
            </div>
            <p className="font-semibold">{formatPrice(product.price * quantity)}</p>
            <button
              onClick={() => removeFromCart(product.id)}
              className="rounded-md px-2 py-1 text-sm text-zinc-500 hover:bg-red-50 hover:text-red-700"
              aria-label={`Quitar ${product.name}`}
            >
              ✕
            </button>
          </li>
        ))}
      </ul>

      <aside className="h-fit rounded-xl border border-zinc-200 bg-white p-5">
        <h2 className="font-semibold">Resumen</h2>
        <p className="mt-2 text-sm text-zinc-500">
          {totalItems} {totalItems === 1 ? "producto" : "productos"}
        </p>
        <div className="mt-4 flex justify-between border-t border-zinc-100 pt-4 text-lg font-bold">
          <span>Total</span>
          <span>{formatPrice(totalPrice)}</span>
        </div>
        <button className="mt-5 w-full rounded-lg bg-pink-600 px-5 py-3 font-semibold text-white hover:bg-pink-700">
          Finalizar compra
        </button>
        <button onClick={clearCart} className="mt-2 w-full rounded-lg px-5 py-2 text-sm text-zinc-500 hover:bg-zinc-100">
          Vaciar carrito
        </button>
      </aside>
    </div>
  );
}
