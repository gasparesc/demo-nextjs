// app/backend/ingresar/actions.ts  →  LOGIN y LOGOUT (la práctica de la clase 9 terminada)
//
// El flujo de login:
//   Usuario envía credenciales → el servidor las valida → guarda una COOKIE HttpOnly → redirige.
//
// Son Server Actions: corren en el servidor, que es el único que puede crear una cookie HttpOnly.

"use server";

import { redirect } from "next/navigation";
import { abrirSesion, cerrarSesion, validarCredenciales } from "@/lib/sesion";

export type EstadoLogin = { error: string | null; email: string };

// Se usa con useActionState (clase 7): recibe el estado anterior y el FormData del formulario
export async function ingresar(_prev: EstadoLogin, formData: FormData): Promise<EstadoLogin> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const desde = String(formData.get("desde") ?? "");

  const usuario = validarCredenciales(email, password);
  if (!usuario) {
    // Mensaje genérico a propósito: no le contamos a un atacante si el email existe o no
    return { error: "Email o contraseña incorrectos", email };
  }

  await abrirSesion(usuario.email); // ← acá se crea la cookie HttpOnly
  console.log(`[login] ✅ ${usuario.email} inició sesión`);

  // Volvemos a la página que quería ver (el proxy nos la pasó en ?desde=...).
  // Solo aceptamos rutas del panel, así nadie puede armar un link que te mande a otro sitio.
  redirect(desde.startsWith("/backend/panel") ? desde : "/backend/panel");
}

export async function salir() {
  await cerrarSesion(); // borra la sesión del servidor y la cookie del navegador
  redirect("/backend/ingresar");
}
