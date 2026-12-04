// app/api/externo/productos/route.ts  →  ENDPOINT: /api/externo/productos
//
// Clase 9 · Sección 3 (CORS). Este endpoint hace de cuenta que es tu BACKEND EXTERNO:
// el Express del módulo anterior corriendo en localhost:4000.
//
// ¿Cómo provocamos un error de CORS de verdad sin levantar otro servidor?
// Para el navegador, http://localhost:3000 y http://127.0.0.1:3000 son ORÍGENES DISTINTOS
// (cambia el nombre del host), aunque por detrás sea la misma compu. Entonces, si la página
// está abierta en localhost y le pide algo a 127.0.0.1, el navegador aplica CORS.
//
//   /api/externo/productos             → NO manda el header de CORS → el navegador lo bloquea
//   /api/externo/productos?cors=si     → SÍ lo manda                → el navegador lo deja pasar
//
// En Express, la "solución 1" sería:
//   import cors from "cors";
//   app.use(cors({ origin: "http://localhost:3000", credentials: true }));
// Ese paquete hace exactamente lo de abajo: agregar el header Access-Control-Allow-Origin.

import { NextResponse } from "next/server";
import { listarProductos } from "@/lib/db-productos";

// Solo les damos permiso a nuestros propios orígenes de desarrollo (nunca uses "*" con cookies)
function origenPermitido(origen: string | null) {
  return origen !== null && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origen);
}

export async function GET(request: Request) {
  const conCors = new URL(request.url).searchParams.get("cors") === "si";
  const origen = request.headers.get("origin"); // de qué página viene el pedido (si es de un navegador)

  const respuesta = NextResponse.json({
    servidor: "Backend externo (hace de cuenta que es Express en :4000)",
    productos: listarProductos().slice(0, 3),
  });

  if (conCors && origenPermitido(origen)) {
    // "Navegador: a esta página de este origen, dejala leer mi respuesta"
    respuesta.headers.set("Access-Control-Allow-Origin", origen!);
    respuesta.headers.set("Vary", "Origin");
  }

  // Ojo: el servidor RESPONDE igual en los dos casos. Es el NAVEGADOR el que, si falta el header,
  // le esconde la respuesta a tu JavaScript. Por eso de servidor a servidor no existe CORS.
  console.log(
    `[externo] Pedido desde ${origen ?? "un servidor (sin origin)"} → ${conCors ? "con" : "sin"} header de CORS`,
  );
  return respuesta;
}
