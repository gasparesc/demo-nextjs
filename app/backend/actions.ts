// app/backend/actions.ts  →  las SERVER ACTIONS del laboratorio de la clase 9
//
// "use server": todas estas funciones corren en el SERVIDOR, aunque las llamen botones de
// Client Components. (Las del login terminado están en app/backend/ingresar/actions.ts.)
//
// Mirá la terminal donde corre `npm run dev`: los console.log de acá aparecen ahí.

"use server";

import axios from "axios";
import { cookies, headers } from "next/headers";
import { listarProductos, restablecerProductos, type ProductoApi } from "@/lib/db-productos";
import { abrirSesion, cerrarSesion, COOKIE_SESION, usuarioActual } from "@/lib/sesion";

// ─── Secciones 4 y 8 · Volver la "base de datos" a como estaba ────────────────────────
export async function restablecer(): Promise<ProductoApi[]> {
  restablecerProductos();
  return listarProductos();
}

// ─── Sección 3 · Llamar al backend externo DESDE EL SERVIDOR ──────────────────────────
// Usamos Axios igual que en el navegador. Pero acá no hay navegador → no hay CORS.
// Y la URL del backend nunca viaja a la compu del usuario: queda escondida en el servidor.
export async function pedirAlBackendDesdeElServidor() {
  // Armamos la dirección completa con el host actual (localhost:3000, o el puerto que uses).
  // Con tu Express real sería fija: "http://localhost:4000/api/productos".
  const host = (await headers()).get("host");
  const url = `http://${host}/api/externo/productos`; // ← sin ?cors=si: no le hace falta

  try {
    const { data, status } = await axios.get(url, { timeout: 5000 });
    console.log(`[server action] Le pedí a ${url} → ${status} (sin CORS: somos un servidor)`);
    return { ok: true as const, status, data, url };
  } catch (error) {
    const mensaje = axios.isAxiosError(error) ? error.message : "Error desconocido";
    return { ok: false as const, mensaje, url };
  }
}

// ─── Secciones 6 y 8 · ¿Hay sesión? Login y logout "rápidos" (sin salir del laboratorio) ──
export async function estadoSesion() {
  const tieneCookie = (await cookies()).has(COOKIE_SESION);
  const usuario = await usuarioActual(); // ¿el token es VÁLIDO? (no alcanza con que exista)
  return { tieneCookie, usuario };
}

export async function iniciarSesionRapida() {
  await abrirSesion("lucia@vicecity.com");
  return estadoSesion();
}

export async function cerrarSesionRapida() {
  await cerrarSesion();
  // No volvemos a leer cookies() acá: dentro de este mismo pedido todavía "ve" la cookie que
  // acabamos de borrar (el borrado viaja en la respuesta). Ya sabemos cómo quedó:
  return { tieneCookie: false, usuario: null };
}
