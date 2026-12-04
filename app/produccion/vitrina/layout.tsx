// app/produccion/vitrina/layout.tsx  →  envuelve a /produccion/vitrina
//
// ✅ PRÁCTICA TERMINADA (clase 10) · PASO 2: la metadata.
// Con esto, la pestaña dice "Vitrina de verano | Leonida Store" y el link compartido por
// WhatsApp muestra título, descripción y foto. (Compará con /produccion/practica/layout.tsx.)

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Vitrina de verano",
  description: "Lo más vendido de Leonida Store: autos, ropa y accesorios de Vice City con envío a todo Leonida.",
  openGraph: {
    title: "Vitrina de verano · Leonida Store",
    description: "Lo más vendido de Vice City, con ofertas de la semana.",
    images: ["/gta/hero-gta6.jpg"],
  },
};

export default function VitrinaLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4">
      <p className="self-start rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
        ✅ Práctica terminada · clase 10
      </p>
      {children}
    </div>
  );
}
