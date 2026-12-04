// app/api/productos/[id]/route.ts  →  ENDPOINT: /api/productos/1, /api/productos/42, ...
//
// Clase 9 · Un Route Handler con RUTA DINÁMICA: la carpeta [id] funciona igual que en las
// páginas (clase 3). El valor llega en `params`, que es una promesa: hay que esperarla con await.
//
// En Express sería: app.get("/api/productos/:id", ...) y leerías req.params.id.

import { NextResponse } from "next/server";
import { borrarProducto, buscarProducto } from "@/lib/db-productos";
import { usuarioActual } from "@/lib/sesion";

// GET /api/productos/2  →  un solo producto (o 404 si no existe)
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; // siempre llega como texto: "2"
  const producto = buscarProducto(Number(id));

  if (!producto) {
    return NextResponse.json({ error: `No existe el producto ${id}` }, { status: 404 });
  }
  return NextResponse.json(producto);
}

// DELETE /api/productos/2  →  borra un producto. ¡Solo si iniciaste sesión!
//
// 🔐 Esta es la "capa 2" de la sección 8: aunque el proxy proteja las PÁGINAS, cualquiera
// puede pegarle a esta URL directo con Postman. Por eso el endpoint vuelve a verificar la
// sesión ANTES de borrar nada. (Comparalo con app/api/inseguro/productos/[id]/route.ts.)
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const usuario = await usuarioActual();
  if (!usuario) {
    return NextResponse.json(
      { error: "No autorizado: iniciá sesión para borrar productos" },
      { status: 401 }, // 401 = Unauthorized: no sabemos quién sos
    );
  }

  const { id } = await params;
  if (!borrarProducto(Number(id))) {
    return NextResponse.json({ error: `No existe el producto ${id}` }, { status: 404 });
  }

  return NextResponse.json({ borrado: Number(id), por: usuario.email });
}
