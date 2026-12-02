// app/estado-global/practica/layout.tsx
//
// 🧩 PRÁCTICA EN VIVO (clase 8): el layout de la tienda de práctica.
// Envuelve a /estado-global/practica: arriba va el encabezado con el contador del carrito
// y abajo ({children}) la página con los productos.
//
// El contador (ContadorCarrito) y los botones (BotonAgregar, en page.tsx) están en lugares
// distintos del árbol. Para que compartan el carrito, lo vamos a hacer GLOBAL con Context API.
//
// ¿Por qué un layout acá y no app/layout.tsx, como dice la slide?
// Porque app/layout.tsx ya tiene el carrito TERMINADO (el de la Navbar). Para practicar
// envolvemos solo esta sección, que es exactamente lo mismo: un Provider puede envolver
// toda la app o una parte.

import ContadorCarrito from "./ContadorCarrito";

// PASO 2 · Importá tu Provider:
// import { CarritoProvider } from "./CarritoContext";

export default function PracticaLayout({ children }: { children: React.ReactNode }) {
  return (
    // PASO 2 · Envolvé TODO lo que devuelve este layout con <CarritoProvider> ... </CarritoProvider>
    // (el encabezado Y el {children}: los dos tienen que estar adentro para leer el mismo carrito)
    <div className="flex flex-col gap-6">
      <header className="flex items-center justify-between rounded-xl bg-zinc-900 px-5 py-3 text-white">
        <span className="font-bold">🌴 Mi tienda de práctica</span>
        <ContadorCarrito />
      </header>

      {children}
    </div>
  );
}
