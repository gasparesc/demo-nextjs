// context/CartContext.tsx
//
// 🛒 El CARRITO GLOBAL de Leonida Store, hecho con Context API (clase 8).
// Es la versión TERMINADA de la práctica: la que usa la tienda de verdad.
//
// Context API funciona en 3 pasos, y los 3 están en este archivo:
//   1. CREAR el contexto            → createContext()
//   2. PROVEERLO con un Provider    → <CartContext.Provider value={...}> (lo exportamos como CartProvider)
//   3. CONSUMIRLO desde cualquier hijo → useContext(), envuelto en nuestro custom hook useCart()
//
// ¿Quién lo usa?
//   - app/layout.tsx              → envuelve TODA la app con <CartProvider>
//   - components/AddToCartButton  → agrega productos (addToCart)
//   - components/Navbar           → muestra el numerito del carrito (totalItems)
//   - components/CartView         → la página /cart: lista, total, quitar y vaciar
//
// Como usa useState y createContext (cosas del navegador), lleva "use client".
// Ojo: el carrito vive en la MEMORIA del navegador. Si recargás la página (F5), se vacía.

"use client";

import { createContext, useContext, useState } from "react";
import type { Product } from "@/lib/products";

export type CartItem = {
  product: Product;
  quantity: number;
};

// Todo lo que el carrito "transmite" a los componentes que lo usen
type CartContextValue = {
  items: CartItem[];
  totalItems: number; // la suma de las cantidades (2 remeras + 1 auto = 3)
  totalPrice: number;
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
};

// PASO 1 · CREAR el contexto.
// Arranca en null: así, si alguien lo usa afuera del Provider, nos damos cuenta (ver useCart abajo).
const CartContext = createContext<CartContextValue | null>(null);

// PASO 2 · PROVEER el contexto.
// Por adentro es un useState común y corriente. Lo nuevo es que lo "transmitimos" hacia abajo
// con el Provider, en vez de pasarlo por props de mano en mano.
export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  function addToCart(product: Product) {
    setItems((prev) => {
      const yaEsta = prev.find((item) => item.product.id === product.id);
      // Si ya estaba, le sumamos 1 a la cantidad. Si no, lo agregamos con cantidad 1.
      // Siempre devolvemos un array NUEVO (nunca modificamos el anterior): así React se entera del cambio.
      if (yaEsta) {
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  }

  function removeFromCart(productId: string) {
    setItems((prev) => prev.filter((item) => item.product.id !== productId));
  }

  function clearCart() {
    setItems([]);
  }

  // Valores "derivados": se calculan a partir de items, no hace falta guardarlos en otro useState
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <CartContext.Provider value={{ items, totalItems, totalPrice, addToCart, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}

// PASO 3 · CONSUMIR el contexto, con un custom hook.
// En cualquier componente: const { totalItems, addToCart } = useCart();
// Así nadie tiene que importar useContext ni CartContext en cada archivo.
export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    // Error claro en vez de un "Cannot read properties of null" misterioso
    throw new Error("useCart() se usó afuera de <CartProvider>. ¿Te olvidaste de envolver la app en app/layout.tsx?");
  }
  return context;
}
