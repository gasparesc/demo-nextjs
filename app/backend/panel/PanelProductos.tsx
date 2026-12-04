// app/backend/panel/PanelProductos.tsx
//
// Clase 9 · Parte A de la práctica, terminada: consumir NUESTRA API (app/api/productos) con Axios.
//
// Fijate lo limpio que queda:
//   const { data } = await api.get("/productos");   → sin res.json(), sin chequear res.ok
//   await api.post("/productos", { nombre, precio }); → sin JSON.stringify, sin headers
//   await api.delete(`/productos/${id}`);             → la cookie de sesión viaja sola
//
// Es un Client Component porque reacciona a clics y guarda la lista en un useState.

"use client";

import axios from "axios";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { ProductoApi } from "@/lib/db-productos";
import { formatPrice } from "@/lib/products";
import { buttonClass, inputClass, labelClass } from "@/components/formularios/styles";

// Saca un mensaje legible de cualquier error de Axios
function mensajeDeError(error: unknown) {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const detalle = (error.response?.data as { error?: string } | undefined)?.error;
    return status ? `${status} · ${detalle ?? error.message}` : error.message;
  }
  return "Error desconocido";
}

export default function PanelProductos() {
  const [productos, setProductos] = useState<ProductoApi[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nombre, setNombre] = useState("");
  const [precio, setPrecio] = useState("");

  async function cargar() {
    setCargando(true);
    try {
      const { data } = await api.get<ProductoApi[]>("/productos"); // ← ya es JSON
      setProductos(data);
      setError(null);
    } catch (err) {
      // 4xx, 5xx, timeout o sin conexión: Axios salta directo acá
      setError(mensajeDeError(err));
    } finally {
      setCargando(false);
    }
  }

  // Al montar el componente, pedimos la lista (clase 6: useEffect con [] = solo una vez)
  useEffect(() => {
    let cancelado = false;
    api
      .get<ProductoApi[]>("/productos")
      .then(({ data }) => !cancelado && setProductos(data))
      .catch((err) => !cancelado && setError(mensajeDeError(err)))
      .finally(() => !cancelado && setCargando(false));
    return () => {
      cancelado = true;
    };
  }, []);

  async function agregar(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await api.post("/productos", { nombre, precio: Number(precio) }); // ← sin JSON.stringify
      setNombre("");
      setPrecio("");
      await cargar();
    } catch (err) {
      setError(mensajeDeError(err)); // ej: "400 · Mandá un nombre y un precio mayor a 0"
    }
  }

  async function borrar(id: number) {
    try {
      // El endpoint DELETE pide sesión. No mandamos nada a mano: la cookie HttpOnly viaja sola.
      await api.delete(`/productos/${id}`);
      await cargar();
    } catch (err) {
      setError(mensajeDeError(err));
    }
  }

  return (
    <section className="grid grid-cols-1 gap-6 rounded-2xl border border-zinc-200 bg-white p-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className="min-w-0">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Productos de /api/productos</h2>
          <button onClick={cargar} className="text-sm font-medium text-pink-700 hover:underline">
            ↻ Recargar
          </button>
        </div>
        <p className="text-xs text-zinc-500">
          <code>api.get(&quot;/productos&quot;)</code> · los trae el navegador con Axios desde nuestro Route Handler
        </p>

        {error && (
          <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            ⚠️ {error}
          </p>
        )}

        {cargando ? (
          <p className="mt-4 text-sm text-zinc-500">Cargando…</p>
        ) : (
          <ul className="mt-4 divide-y divide-zinc-100">
            {productos.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                <span className="min-w-0 truncate">
                  <span className="mr-2 font-mono text-xs text-zinc-400">#{p.id}</span>
                  {p.nombre}
                </span>
                <span className="flex shrink-0 items-center gap-3">
                  <span className="font-medium">{formatPrice(p.precio)}</span>
                  <button
                    onClick={() => borrar(p.id)}
                    aria-label={`Borrar ${p.nombre}`}
                    className="rounded-md px-2 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    Borrar
                  </button>
                </span>
              </li>
            ))}
            {productos.length === 0 && <li className="py-2 text-sm text-zinc-500">No quedan productos.</li>}
          </ul>
        )}
      </div>

      <form onSubmit={agregar} className="flex flex-col gap-3 rounded-xl bg-zinc-50 p-4">
        <p className="font-semibold">Agregar producto</p>
        <p className="-mt-2 text-xs text-zinc-500">
          <code>api.post(&quot;/productos&quot;, {"{ nombre, precio }"})</code>
        </p>
        <div>
          <label htmlFor="panel-nombre" className={labelClass}>
            Nombre
          </label>
          <input
            id="panel-nombre"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Gorra Flamingo"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="panel-precio" className={labelClass}>
            Precio
          </label>
          <input
            id="panel-precio"
            type="number"
            value={precio}
            onChange={(e) => setPrecio(e.target.value)}
            placeholder="9000"
            className={inputClass}
          />
        </div>
        <button type="submit" className={buttonClass}>
          Agregar con Axios
        </button>
        <p className="text-xs text-zinc-500">Probá mandarlo vacío: el endpoint responde 400 y Axios salta al catch.</p>
      </form>
    </section>
  );
}
