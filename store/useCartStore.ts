// store/useCartStore.ts
//
// 🐻 El MISMO carrito, pero con Zustand (clase 8, bonus de la práctica).
// Comparalo con context/CartContext.tsx: hace lo mismo con muchísimo menos código.
//
//   - No hay createContext, ni Provider, ni custom hook aparte: create() ya nos devuelve el hook.
//   - No hay que envolver nada en app/layout.tsx: el store vive afuera de React y cualquier
//     componente lo puede usar directamente.
//   - set() es como el setState: recibe el estado actual y devolvés lo que cambia.
//
// Lo usa la sección 7 de /estado-global (la mini tienda con Zustand).
// Es un carrito APARTE del de la Navbar: lo que agregues acá no aparece en /cart.

import { create } from "zustand";
import type { Product } from "@/lib/products";

type CartStore = {
  items: Product[];
  addItem: (item: Product) => void;
  clear: () => void;
};

export const useCartStore = create<CartStore>((set) => ({
  items: [],
  addItem: (item) => set((state) => ({ items: [...state.items, item] })),
  clear: () => set({ items: [] }),
}));

// Y en cualquier componente (con "use client"), pedís SOLO lo que necesitás:
//   const cantidad = useCartStore((state) => state.items.length);
//   const addItem  = useCartStore((state) => state.addItem);
