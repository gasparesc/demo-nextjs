// app/api/eco/route.ts  →  ENDPOINT: /api/eco
//
// Clase 9 · Sección 2 (interceptores). Un endpoint "espejo": te devuelve algunos headers que
// le llegaron en el pedido. Sirve para comprobar que el interceptor de Axios realmente los agregó.

import { NextResponse } from "next/server";

export async function GET(request: Request) {
  return NextResponse.json({
    mensaje: "Estos son los headers que me llegaron:",
    authorization: request.headers.get("authorization") ?? "(no vino)",
    "x-clase": request.headers.get("x-clase") ?? "(no vino)",
  });
}
