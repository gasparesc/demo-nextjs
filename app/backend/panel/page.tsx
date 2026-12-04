// app/backend/panel/page.tsx  →  URL: /backend/panel   (🔐 ZONA PRIVADA)
//
// Clase 9 · La práctica terminada: un panel al que solo entrás con sesión.
//
// Está protegido con DOS capas (la "defensa en profundidad" de /backend#seccion-8):
//   Capa 1 · proxy.ts: si no tenés la cookie "sesion", ni llegás acá (te manda a /backend/ingresar).
//   Capa 2 · esta página: vuelve a validar el token con usuarioActual(). El proxy solo mira si
//            la cookie EXISTE; acá se verifica que sea VÁLIDA.
//
// Probalo: DevTools → Application → Cookies → borrá "sesion" y recargá. El proxy te patea al login.

import Link from "next/link";
import { redirect } from "next/navigation";
import { salir } from "../ingresar/actions";
import PanelProductos from "./PanelProductos";
import { usuarioActual } from "@/lib/sesion";

export default async function PanelPage() {
  // Capa 2: la llave de la puerta de tu departamento
  const usuario = await usuarioActual();
  if (!usuario) redirect("/backend/ingresar?motivo=sesion-invalida");

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 rounded-2xl bg-zinc-900 p-6 text-white sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-pink-300">🔐 Zona privada · /backend/panel</p>
          <h1 className="mt-1 text-2xl font-bold">¡Hola, {usuario.nombre}!</h1>
          <p className="mt-1 text-sm text-zinc-300">
            Iniciaste sesión como <code>{usuario.email}</code>. El servidor lo sabe porque leyó tu cookie HttpOnly.
          </p>
        </div>
        {/* Logout: un formulario que llama a una Server Action (borra la cookie y redirige) */}
        <form action={salir}>
          <button className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-zinc-900 hover:bg-pink-100">
            Cerrar sesión
          </button>
        </form>
      </header>

      <PanelProductos />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-zinc-200 bg-white p-5 text-sm">
          <p className="font-semibold">🧪 Prueba en vivo: borrar la cookie</p>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-zinc-600">
            <li>
              Abrí DevTools (F12) → <strong>Application</strong> → <strong>Cookies</strong> → <code>localhost</code>.
            </li>
            <li>
              Fijate que <code>sesion</code> tiene el tilde en la columna <strong>HttpOnly</strong>.
            </li>
            <li>Borrala (clic derecho → Delete) y recargá con F5.</li>
            <li>El proxy te manda a /backend/ingresar. ¡Y te dice de dónde venías!</li>
          </ol>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-5 text-sm">
          <p className="font-semibold">🗂️ Las subrutas también están protegidas</p>
          <p className="mt-2 text-zinc-600">
            El matcher dice <code>/backend/panel/:path*</code>: protege esta carpeta y todo lo que tenga adentro.
          </p>
          <Link
            href="/backend/panel/ventas/2026"
            className="mt-3 inline-block font-medium text-pink-700 hover:underline"
          >
            Ir a /backend/panel/ventas/2026 →
          </Link>
        </div>
      </div>
    </div>
  );
}
