// proxy.ts  (en versiones anteriores de Next.js se llamaba middleware.ts)
//
// Intercepta cada visita ANTES de que llegue a la página. Vive en la raíz del proyecto
// (al lado de la carpeta app/) y solo puede haber UNO.
//
// Es el control de seguridad del aeropuerto: revisa tu pasaporte (la cookie) ANTES de dejarte
// entrar a la sala de embarque. Si no lo tenés, ni siquiera te deja ver la puerta.
//
// Hace 3 cosas:
//   1) Clase 3 · Escribe en la terminal cada vez que alguien entra a /dashboard (solo mira).
//   2) Clase 9 · Protege /backend/panel: sin la cookie "sesion", te manda a /backend/ingresar.
//   3) Clase 9 · Si YA iniciaste sesión y entrás a /backend/ingresar, te manda directo al panel.
//
// ⚠️ El proxy solo se fija si la cookie EXISTE: es un chequeo rápido (optimista). NO sabe si el
// token es válido. La validación de verdad la hacen las páginas y los endpoints con
// usuarioActual() (lib/sesion.ts). Es la "regla de oro" de /backend#seccion-8.

import { NextResponse, type NextRequest } from "next/server";

// El mismo nombre que COOKIE_SESION en lib/sesion.ts. Lo escribimos a mano porque el proxy
// corre separado del resto de la app: Next.js recomienda no depender de otros módulos acá.
const COOKIE_SESION = "sesion";

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // 1) Clase 3: solo mirar
  if (pathname.startsWith("/dashboard")) {
    console.log(`[proxy] Alguien entró a: ${pathname}`);
    return NextResponse.next(); // dejamos pasar la solicitud sin cambios
  }

  const tieneSesion = request.cookies.has(COOKIE_SESION);

  // 2) Clase 9: la zona privada
  if (pathname.startsWith("/backend/panel")) {
    if (!tieneSesion) {
      // Sin pasaporte → a la entrada. Le pasamos de dónde venía para volver después del login.
      const login = new URL("/backend/ingresar", request.url);
      login.searchParams.set("desde", pathname);
      console.log(`[proxy] 🚫 ${pathname} sin cookie → redirijo a /backend/ingresar`);
      return NextResponse.redirect(login);
    }
    console.log(`[proxy] ✅ ${pathname} con cookie → pasa`);
    return NextResponse.next();
  }

  // 3) Clase 9: si ya tenés sesión, el login no tiene sentido → al panel.
  //    Excepción: si el panel te mandó acá porque tu cookie es inválida (?motivo=...),
  //    te dejamos quedarte. Si no, el panel te manda al login, el login al panel, el panel al
  //    login... ¡y Chrome corta con ERR_TOO_MANY_REDIRECTS! (sección 7)
  if (pathname === "/backend/ingresar" && tieneSesion && !searchParams.has("motivo")) {
    console.log("[proxy] ↪ Ya tenés sesión: de /backend/ingresar al panel");
    return NextResponse.redirect(new URL("/backend/panel", request.url));
  }

  // ─── 🧩 PRÁCTICA (clase 9) · PASO 5 ───────────────────────────────────────────────────
  // Protegé tu zona privada. Descomentá este bloque y sumá "/backend/practica/privado/:path*"
  // al matcher de abajo (si no está en el matcher, el proxy ni se despierta en esa ruta).
  //
  // if (pathname.startsWith("/backend/practica/privado")) {
  //   const token = request.cookies.get("sesion-practica");
  //   if (!token) {
  //     return NextResponse.redirect(new URL("/backend/practica/login", request.url));
  //   }
  //   return NextResponse.next();
  // }
  // ─────────────────────────────────────────────────────────────────────────────────────

  return NextResponse.next();
}

// matcher: en qué rutas se ejecuta el proxy. Sin matcher corre en TODAS (¡hasta en las imágenes
// y el CSS!). :path* = esa carpeta y todo lo que tenga adentro (/backend/panel/ventas/2026).
export const config = {
  matcher: [
    "/dashboard/:path*",
    "/backend/panel/:path*",
    "/backend/ingresar",
    // PASO 5 · "/backend/practica/privado/:path*",
  ],
};
