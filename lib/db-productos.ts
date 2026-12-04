// lib/db-productos.ts
//
// Clase 9 · La "base de datos" de MENTIRA que usan nuestros endpoints de API
// (app/api/productos/route.ts y app/api/productos/[id]/route.ts).
//
// Es una lista guardada en la memoria del servidor, igual que lib/usuarios.ts de la clase 7.
// En tu proyecto real, acá irían las consultas a PostgreSQL, MongoDB, etc. Lo importante:
// el código de los endpoints NO cambia si mañana esto pasa a ser una base de datos de verdad.
//
// ⚠️ Como vive en memoria, se reinicia cada vez que frenás y volvés a levantar `npm run dev`.
//
// Solo se usa desde el servidor (Route Handlers, Server Actions y Server Components).

export type ProductoApi = {
  id: number;
  nombre: string;
  precio: number;
};

const productosIniciales: ProductoApi[] = [
  { id: 1, nombre: "Auto Deportivo", precio: 2450000 },
  { id: 2, nombre: "Remera Vice City", precio: 15000 },
  { id: 3, nombre: "Celular Vice Phone", precio: 180000 },
  { id: 4, nombre: "Moto Sunset", precio: 890000 },
  { id: 5, nombre: "Buzo Leonida", precio: 32000 },
];

// Guardamos la tabla en `globalThis` para que no se pierda cada vez que guardás un archivo
// y Next.js recarga el código. Pensalo como "la tabla productos".
const db = globalThis as unknown as { productosApi?: ProductoApi[]; ultimoIdApi?: number };
db.productosApi ??= structuredClone(productosIniciales);
db.ultimoIdApi ??= productosIniciales.length;

export function listarProductos(): ProductoApi[] {
  return db.productosApi!;
}

export function buscarProducto(id: number): ProductoApi | undefined {
  return db.productosApi!.find((p) => p.id === id);
}

export function crearProducto(datos: { nombre: string; precio: number }): ProductoApi {
  db.ultimoIdApi! += 1;
  const nuevo = { id: db.ultimoIdApi!, ...datos };
  db.productosApi!.push(nuevo);
  return nuevo;
}

// Devuelve true si lo encontró y lo borró
export function borrarProducto(id: number): boolean {
  const antes = db.productosApi!.length;
  db.productosApi = db.productosApi!.filter((p) => p.id !== id);
  return db.productosApi.length < antes;
}

// Vuelve todo a como estaba al principio (lo usa el botón "Restablecer" del laboratorio)
export function restablecerProductos() {
  db.productosApi = structuredClone(productosIniciales);
  db.ultimoIdApi = productosIniciales.length;
}

// Simula la demora de una base de datos o de un backend lento
export function esperar(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
