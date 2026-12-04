// app/api/inseguro/productos/[id]/route.ts  →  ENDPOINT: /api/inseguro/productos/3
//
// Clase 9 · Sección 8. ⚠️ EL EJEMPLO DE LO QUE NO HAY QUE HACER ⚠️
//
// Este DELETE borra productos SIN verificar la sesión. "Total, la página del panel ya está
// protegida por el proxy, nadie va a llegar acá"... ¡Error! Cualquiera que descubra esta URL
// le pega directo con Postman (o con fetch desde la consola) y se saltea toda la interfaz.
//
// Compará con app/api/productos/[id]/route.ts, que sí llama a usuarioActual() antes de borrar.
// Existe solo para mostrarlo en el laboratorio: no copies este archivo en tu proyecto.

import { NextResponse } from "next/server";
import { borrarProducto } from "@/lib/db-productos";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  // 🚨 Falta esto:  const usuario = await usuarioActual(); if (!usuario) return 401...

  if (!borrarProducto(Number(id))) {
    return NextResponse.json({ error: `No existe el producto ${id}` }, { status: 404 });
  }
  return NextResponse.json({ borrado: Number(id), por: "cualquiera 😬" });
}
