// app/backend/practica/page.tsx  →  URL: /backend/practica
//
// 🧩 PRÁCTICA EN VIVO (clase 9): Axios + API interna + login protegido.
//
// Hoy nada funciona: los botones solo escriben en la consola, el login no guarda nada y la
// "zona privada" la puede ver cualquiera. Seguí los pasos marcados con "PASO", EN ORDEN.
// Guardá después de cada uno y mirá el navegador.
//
//   PARTE A · Axios + Route Handler
//   PASO 1 · Crear el endpoint app/api/practica/productos/route.ts   → ver README-CLASE-09.md
//   PASO 2 · Crear la instancia de Axios (api.ts, en esta carpeta)    → ver README-CLASE-09.md
//   PASO 3 · Usar api.get y api.post                                 → ProductosPractica.tsx
//
//   PARTE B · Login + protección de rutas
//   PASO 4 · Guardar la cookie HttpOnly al iniciar sesión             → login/actions.ts
//   PASO 5 · Proteger /backend/practica/privado con el proxy          → proxy.ts (en la raíz)
//   PASO 6 · Cerrar sesión (borrar la cookie)                         → login/actions.ts
//
// ¿Te trabaste? La versión terminada: lib/api.ts, app/api/productos/route.ts,
// app/backend/ingresar/actions.ts, app/backend/panel/ y proxy.ts.

import Link from "next/link";
import ProductosPractica from "./ProductosPractica";

export default function PracticaPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-wide text-pink-600">🧩 Práctica · Clase 9</p>
        <h1 className="mt-1 text-2xl font-bold">Axios + API interna + login protegido</h1>
        <p className="mt-1 text-zinc-600">
          Seguí los pasos en <code>README-CLASE-09.md</code>. Por ahora los botones solo escriben en la consola (F12).
        </p>
      </div>

      <section className="rounded-2xl border border-zinc-200 bg-white p-6">
        <p className="text-xs font-bold uppercase tracking-wide text-zinc-500">Parte A · Pasos 1 a 3</p>
        <h2 className="mt-1 text-lg font-bold">Mis productos (desde mi propia API)</h2>
        <ProductosPractica />
      </section>

      <section className="rounded-2xl border border-zinc-200 bg-white p-6">
        <p className="text-xs font-bold uppercase tracking-wide text-zinc-500">Parte B · Pasos 4 a 6</p>
        <h2 className="mt-1 text-lg font-bold">Login y zona privada</h2>
        <p className="mt-1 text-sm text-zinc-600">
          Hoy la zona privada la ve cualquiera. Cuando termines, sin la cookie <code>sesion-practica</code> el proxy te va a
          mandar al login.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/backend/practica/login"
            className="rounded-lg bg-pink-600 px-4 py-2 text-sm font-semibold text-white hover:bg-pink-700"
          >
            Ir al login de práctica
          </Link>
          <Link
            href="/backend/practica/privado"
            className="rounded-lg border border-pink-600 px-4 py-2 text-sm font-semibold text-pink-700 hover:bg-pink-50"
          >
            🔒 Ir a la zona privada
          </Link>
        </div>
      </section>
    </div>
  );
}
