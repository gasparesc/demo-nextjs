// app/api/productos/route.ts  →  ENDPOINT: /api/productos
//
// Clase 9 · Un Route Handler: el "Express" que vive adentro de Next.js.
//
// La convención: la carpeta es la URL y el archivo se llama route.ts.
// Exportás una función por cada método HTTP que querés atender: GET, POST, PUT, DELETE...
//
// Lo mismo en Express sería:
//   app.get("/api/productos", (req, res) => res.json(productos));
//   app.post("/api/productos", (req, res) => res.status(201).json(nuevo));
//
// ⚠️ En una misma carpeta NO pueden convivir page.tsx y route.ts: los dos responderían la
// misma URL. Por eso las APIs suelen ir todas juntas adentro de app/api/.
//
// (La clase 3 tiene otro endpoint más simple en app/api/products/route.ts.)

import { NextResponse } from "next/server";
import { crearProducto, esperar, listarProductos } from "@/lib/db-productos";

// GET /api/productos  →  la lista completa
// Bonus para la clase: /api/productos?demora=3000 tarda 3 segundos en responder
// (lo usamos para probar el timeout de Axios en la sección 2).
export async function GET(request: Request) {
  const demora = Number(new URL(request.url).searchParams.get("demora") ?? 0);
  if (demora > 0) await esperar(Math.min(demora, 10000));

  return NextResponse.json(listarProductos());
}

// POST /api/productos  →  crea un producto nuevo con lo que llega en el body
export async function POST(request: Request) {
  // req.json() lee el body y lo convierte de texto a objeto (como express.json())
  const body = await request.json().catch(() => null);

  const nombre = typeof body?.nombre === "string" ? body.nombre.trim() : "";
  const precio = Number(body?.precio);

  // Validamos SIEMPRE en el servidor: cualquiera puede mandar cualquier cosa (con Postman, por ejemplo)
  if (!nombre || !Number.isFinite(precio) || precio <= 0) {
    return NextResponse.json(
      { error: "Mandá un nombre y un precio mayor a 0" },
      { status: 400 }, // 400 = Bad Request: el pedido vino mal armado
    );
  }

  const nuevo = crearProducto({ nombre, precio });
  return NextResponse.json({ creado: nuevo }, { status: 201 }); // 201 = Created
}
