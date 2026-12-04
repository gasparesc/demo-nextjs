// app/backend/practica/login/page.tsx  →  URL: /backend/practica/login
//
// 🧩 PRÁCTICA (clase 9) · PARTE B: el formulario de login.
// Esta página NO hay que tocarla: el formulario ya llama a la Server Action iniciarSesion
// (login/actions.ts). Lo que tenés que completar está allá (PASO 4).
//
// Es un Server Component: un <form action={...}> con una Server Action no necesita "use client".

import Link from "next/link";
import { iniciarSesion } from "./actions";

export default async function LoginPracticaPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="mx-auto flex max-w-sm flex-col gap-4 py-4">
      <form action={iniciarSesion} className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-pink-600">🧩 Práctica · Paso 4</p>
          <h1 className="mt-1 text-2xl font-bold">Login de práctica</h1>
          <p className="mt-1 text-sm text-zinc-600">
            Usuario: <code>alumno@bootcamp.com</code> · <code>123456</code>
          </p>
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
            Email o contraseña incorrectos
          </p>
        )}

        <label className="flex flex-col gap-1 text-sm font-medium">
          Email
          <input
            name="email"
            type="email"
            required
            defaultValue="alumno@bootcamp.com"
            className="rounded-lg border border-zinc-300 px-3 py-2 font-normal"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Contraseña
          <input
            name="password"
            type="password"
            required
            defaultValue="123456"
            className="rounded-lg border border-zinc-300 px-3 py-2 font-normal"
          />
        </label>
        <button type="submit" className="rounded-lg bg-pink-600 px-4 py-2.5 font-semibold text-white hover:bg-pink-700">
          Ingresar
        </button>
      </form>

      <Link href="/backend/practica" className="text-center text-sm font-medium text-pink-700 hover:underline">
        ← Volver a la práctica
      </Link>
    </div>
  );
}
