// app/produccion/practica/layout.tsx  →  envuelve a /produccion/practica
//
// 🧩 PRÁCTICA (clase 10) · PASO 2: la metadata.
// Hoy esta página no dice nada de sí misma: la pestaña muestra el título genérico del layout raíz
// ("Leonida Store · Demo Next.js") y el link compartido sale sin descripción ni foto.
//
// Agregá ACÁ un `export const metadata` (mirá README-CLASE-10.md). No olvides el import del tipo:
//   import type { Metadata } from "next";

// PASO 2 · export const metadata: Metadata = { ... };

export default function PracticaLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4">
      <p className="self-start rounded-full bg-pink-100 px-3 py-1 text-xs font-bold text-pink-800">
        🧩 Práctica · clase 10 · seguí README-CLASE-10.md
      </p>
      {children}
    </div>
  );
}
