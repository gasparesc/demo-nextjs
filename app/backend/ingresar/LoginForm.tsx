// app/backend/ingresar/LoginForm.tsx
//
// El formulario de login. Usa useActionState (clase 7) para mostrar el error que devuelve la
// Server Action, y el "pending" para deshabilitar el botón mientras el servidor responde.
// Si el login sale bien, la acción hace redirect() y ni volvemos a este componente.

"use client";

import { useActionState } from "react";
import { ingresar, type EstadoLogin } from "./actions";
import { buttonClass, inputClass, labelClass } from "@/components/formularios/styles";

const estadoInicial: EstadoLogin = { error: null, email: "lucia@vicecity.com" };

export default function LoginForm({ desde }: { desde: string }) {
  const [estado, formAction, pending] = useActionState(ingresar, estadoInicial);

  return (
    <form action={formAction} className="mt-5 flex flex-col gap-4">
      {/* Un input oculto: viaja con el formulario pero el usuario no lo ve */}
      <input type="hidden" name="desde" value={desde} />

      <div>
        <label htmlFor="login-email" className={labelClass}>
          Email
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          required
          defaultValue={estado.email}
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="login-password" className={labelClass}>
          Contraseña
        </label>
        <input id="login-password" name="password" type="password" required placeholder="vicecity" className={inputClass} />
      </div>

      {estado.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
          {estado.error}
        </p>
      )}

      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Validando en el servidor…" : "Ingresar"}
      </button>
    </form>
  );
}
