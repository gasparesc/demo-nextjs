// app/backend/ingresar/page.tsx  →  URL: /backend/ingresar
//
// Clase 9 · El LOGIN de verdad (la práctica terminada). Es otro login distinto al de la
// clase 4 (/login), que solo simulaba y siempre te dejaba pasar.
//
// Puede llegar con dos datos en la URL:
//   ?desde=/backend/panel/ventas/2026  → lo agrega el proxy: a dónde querías ir antes de que te frenara
//   ?motivo=sesion-invalida            → lo agrega el panel: tenías cookie, pero el servidor no la reconoció

import Link from "next/link";
import LoginForm from "./LoginForm";

export default async function IngresarPage({
  searchParams,
}: {
  searchParams: Promise<{ desde?: string; motivo?: string }>;
}) {
  const { desde, motivo } = await searchParams;

  return (
    <div className="mx-auto flex max-w-sm flex-col gap-4 py-4">
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wide text-pink-600">Clase 9 · Login con cookie HttpOnly</p>
        <h1 className="mt-1 text-2xl font-bold">Ingresar al panel</h1>

        {desde && (
          <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
            🛂 El <strong>proxy</strong> te frenó: querías entrar a <code>{desde}</code> sin la cookie de sesión.
          </p>
        )}
        {motivo === "sesion-invalida" && (
          <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-900">
            🔐 Tenías una cookie <code>sesion</code>, pero el <strong>servidor no la reconoce</strong> (es falsa, o
            reiniciaste <code>npm run dev</code> y las sesiones se borraron). El proxy te dejó pasar; la página, no.
          </p>
        )}

        <LoginForm desde={desde ?? ""} />
      </div>

      <div className="rounded-xl bg-zinc-100 p-4 text-sm text-zinc-700">
        <p className="font-semibold">Usuarios de prueba</p>
        <ul className="mt-1 space-y-0.5 font-mono text-xs">
          <li>lucia@vicecity.com · vicecity</li>
          <li>alumno@bootcamp.com · 123456</li>
        </ul>
        <p className="mt-2 text-xs text-zinc-500">
          Viven en <code>lib/sesion.ts</code>. Probá también con una contraseña incorrecta.
        </p>
      </div>

      <Link href="/backend" className="text-center text-sm font-medium text-pink-700 hover:underline">
        ← Volver al laboratorio
      </Link>
    </div>
  );
}
