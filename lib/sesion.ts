// lib/sesion.ts
//
// Clase 9 · El "sistema de usuarios" de la tienda, hecho a mano para entender cómo funciona.
// (En un proyecto real usarías Clerk, Auth.js o Better Auth: lo vemos en /backend#seccion-8.)
//
// Cómo funciona el login:
//   1. El usuario manda email y contraseña.
//   2. El servidor los valida contra la "tabla" de usuarios.
//   3. Si están bien, crea un TOKEN de sesión (un texto largo y al azar) y lo anota en la
//      "tabla" de sesiones: token → email.
//   4. Le manda el token al navegador en una COOKIE HttpOnly llamada "sesion".
//   5. En cada pedido siguiente, el navegador manda la cookie solita. El servidor busca el
//      token en la tabla de sesiones y así sabe quién es.
//
// ¿Y los JWT? Son otra forma de armar el token: en vez de anotarlo en una tabla, el servidor
// lo FIRMA con una clave secreta y adentro guarda los datos del usuario. La idea de la cookie
// HttpOnly es exactamente la misma.
//
// ⚠️ Las sesiones viven en memoria: si reiniciás `npm run dev`, se borran. Tu navegador va a
// seguir teniendo la cookie, pero el servidor ya no la va a reconocer (probalo: es un buen
// ejemplo de por qué hay que validar en el servidor y no solo mirar si la cookie existe).
//
// Solo se usa desde el servidor.

import { cookies } from "next/headers";

// El nombre de la cookie. proxy.ts usa el mismo nombre (escrito a mano, ver el comentario allá).
export const COOKIE_SESION = "sesion";

type Usuario = { nombre: string; email: string; password: string };

// ⚠️ NUNCA guardes contraseñas así en un proyecto real: se guardan "hasheadas" (con bcrypt o
// argon2). Acá están en texto plano para que se entienda el flujo.
const usuarios: Usuario[] = [
  { nombre: "Lucía", email: "lucia@vicecity.com", password: "vicecity" },
  { nombre: "Alumno", email: "alumno@bootcamp.com", password: "123456" },
];

// La "tabla" de sesiones: token → email. En globalThis para que sobreviva a los guardados.
const db = globalThis as unknown as { sesiones?: Map<string, string> };
db.sesiones ??= new Map();

// ¿Email y contraseña correctos? Devuelve el usuario (sin la contraseña) o null.
export function validarCredenciales(email: string, password: string) {
  const usuario = usuarios.find(
    (u) => u.email === email.trim().toLowerCase() && u.password === password,
  );
  return usuario ? { nombre: usuario.nombre, email: usuario.email } : null;
}

// Crea la sesión y guarda la cookie HttpOnly.
// Solo se puede llamar desde una Server Action o un Route Handler (cookies().set no funciona
// mientras se dibuja un Server Component).
export async function abrirSesion(email: string) {
  const token = crypto.randomUUID(); // ej: "3b241101-e2bb-4255-8caf-4136c566a962"
  db.sesiones!.set(token, email);

  (await cookies()).set(COOKIE_SESION, token, {
    httpOnly: true, // el JavaScript del navegador NO la puede leer (te protege del XSS)
    // secure: solo viaja por HTTPS. En desarrollo usamos http://localhost, por eso lo
    // prendemos solo en producción.
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax", // no viaja en pedidos que arman OTROS sitios (te protege del CSRF)
    path: "/", // vale para todas las rutas de la app
    maxAge: 60 * 60 * 2, // dura 2 horas (en segundos)
  });
}

// Borra la sesión de la tabla y la cookie del navegador
export async function cerrarSesion() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_SESION)?.value;
  if (token) db.sesiones!.delete(token);
  cookieStore.delete(COOKIE_SESION);
}

// La validación DE VERDAD: ¿la cookie trae un token que el servidor conoce?
// Devuelve el usuario logueado o null. Se puede usar en Server Components, Server Actions y
// Route Handlers. Es la "capa 2" de la sección 8: la llave de la puerta de tu departamento.
export async function usuarioActual() {
  const token = (await cookies()).get(COOKIE_SESION)?.value;
  if (!token) return null;

  const email = db.sesiones!.get(token);
  if (!email) return null; // hay cookie, pero el token es falso o ya venció

  const usuario = usuarios.find((u) => u.email === email);
  return usuario ? { nombre: usuario.nombre, email: usuario.email } : null;
}
