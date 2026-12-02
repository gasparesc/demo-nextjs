// components/estado-global/ClientShell.tsx
//
// Sección 4 · Un Client Component que recibe {children}, igual que <CartProvider>.
//
// Tiene un useState: cada clic lo vuelve a dibujar en el navegador. Pero lo que llega por
// children (un Server Component) NO se vuelve a ejecutar: React solo lo vuelve a poner en su lugar.

"use client";

import { useState } from "react";

export default function ClientShell({ children }: { children: React.ReactNode }) {
  const [clics, setClics] = useState(0);

  return (
    <div className="flex flex-col gap-3 rounded-xl border-2 border-sky-400 bg-sky-50 p-4">
      <p className="text-sm font-bold text-sky-900">🔵 Client Component · &quot;use client&quot;</p>
      <button
        onClick={() => setClics((c) => c + 1)}
        className="self-start rounded-lg bg-sky-600 px-3 py-2 text-sm font-semibold text-white hover:bg-sky-700 active:scale-95"
      >
        Re-renderizar este componente ({clics})
      </button>
      {children}
    </div>
  );
}
