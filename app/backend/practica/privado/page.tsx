// app/backend/practica/privado/page.tsx  →  URL: /backend/practica/privado
//
// 🧩 PRÁCTICA (clase 9) · PARTE B: la "zona privada".
// Hoy la puede ver CUALQUIERA. En el PASO 5 la protegés desde proxy.ts (en la raíz del proyecto):
// sin la cookie "sesion-practica", el proxy te va a mandar al login antes de llegar acá.
//
// El botón "Cerrar sesión" llama a la Server Action cerrarSesion (PASO 6, en login/actions.ts).

import Link from "next/link";
import { cerrarSesion } from "../login/actions";

export default function PrivadoPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-2xl bg-zinc-900 p-6 text-white">
        <p className="text-sm font-medium uppercase tracking-wide text-pink-300">🔒 /backend/practica/privado</p>
        <h1 className="mt-1 text-2xl font-bold">Zona privada de práctica</h1>
        <p className="mt-2 text-zinc-300">
          Si estás viendo esto <strong>sin haber iniciado sesión</strong>, el proxy todavía no te protege (PASO 5).
        </p>
        <form action={cerrarSesion} className="mt-4">
          <button className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-zinc-900 hover:bg-pink-100">
            Cerrar sesión
          </button>
        </form>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-5 text-sm">
        <p className="font-semibold">🧪 Cuando termines, probá:</p>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-zinc-600">
          <li>Cerrá sesión y entrá a esta página: el proxy te patea al login.</li>
          <li>Iniciá sesión: llegás acá.</li>
          <li>
            DevTools (F12) → <strong>Application</strong> → <strong>Cookies</strong>: mirá el tilde de{" "}
            <strong>HttpOnly</strong> en <code>sesion-practica</code>. Borrala y recargá.
          </li>
        </ol>
      </div>

      <Link href="/backend/practica" className="text-sm font-medium text-pink-700 hover:underline">
        ← Volver a la práctica
      </Link>
    </div>
  );
}
