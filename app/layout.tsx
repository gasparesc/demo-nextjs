// app/layout.tsx  →  LAYOUT RAÍZ
//
// Pensalo como el "marco" de toda la app: lo que pongas acá aparece en TODAS las páginas.
// Por eso es el lugar ideal para la Navbar y el Footer.
//
// Dos reglas que tiene que cumplir sí o sí:
//   - Tiene que existir: Next.js no arranca sin un layout raíz.
//   - Tiene que tener las etiquetas <html> y <body>.
//
// La prop `children` es la página que estás visitando (o el layout que la envuelve).
//
// Clase 8 · <CartProvider> envuelve a toda la app: así el carrito es GLOBAL y lo pueden usar
// la Navbar, los botones de "Agregar al carrito" y la página /cart, sin pasar props.
// ¿Y este archivo no se vuelve Client Component? ¡NO! Sigue siendo un Server Component,
// y todo lo que entra por {children} (tus páginas) también. Lo explica /estado-global#seccion-4.

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { CartProvider } from "@/context/CartContext";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Clase 10 · SEO. Esto es lo que ven Google y WhatsApp cuando comparten un link de la tienda.
//   - title.default: el título si la página no dice nada.
//   - title.template: si una página exporta title: "Remera Vice City", la pestaña dice
//     "Remera Vice City | Leonida Store" (el %s se reemplaza por el título de la página).
//   - metadataBase: la dirección del sitio, para armar las URLs completas de las imágenes (og:image).
//     En Vercel sale sola de una variable de entorno que crea Vercel; en tu compu, localhost.
const urlDelSitio = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(urlDelSitio),
  title: {
    default: "Leonida Store · Demo Next.js",
    template: "%s | Leonida Store",
  },
  description: "Tienda de ejemplo para aprender Next.js y el App Router",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      {/* suppressHydrationWarning: algunas extensiones del navegador (ColorZilla,
          Grammarly, etc.) agregan atributos al <body> y causan un "hydration error".
          Esto le dice a React que ignore esas diferencias SOLO en esta etiqueta. */}
      <body
        className="flex min-h-full flex-col bg-zinc-50 text-zinc-900"
        suppressHydrationWarning
      >
        {/* El Provider envuelve a la Navbar Y a las páginas: los dos tienen que leer el mismo carrito */}
        <CartProvider>
          <Navbar />

          {/* Acá adentro se renderiza la página de la ruta actual */}
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
            {children}
          </main>

          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
