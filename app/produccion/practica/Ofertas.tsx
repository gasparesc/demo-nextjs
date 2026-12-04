// app/produccion/practica/Ofertas.tsx
//
// Le pide los productos a la API con la instancia de Axios de esta carpeta (api.ts).
// No hace falta tocar este archivo: el PASO 1 está en api.ts. Fijate que abajo del título se ve
// a qué dirección le está pidiendo.

"use client";

import axios from "axios";
import { useEffect, useState } from "react";
import { api } from "./api";

type Producto = { id: number; nombre: string; precio: number };

export default function Ofertas() {
  const [productos, setProductos] = useState<Producto[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<Producto[]>("/productos")
      .then(({ data }) => {
        // Si la URL está mal (por ejemplo, la variable no existe), puede llegar una página HTML en vez de la lista
        if (Array.isArray(data)) setProductos(data);
        else setError("la respuesta no es una lista de productos. ¿La URL de la API está bien?");
      })
      .catch((e) => setError(axios.isAxiosError(e) ? e.message : "Error desconocido"));
  }, []);

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-5">
      <h2 className="text-xl font-bold">🔥 Ofertas de la semana</h2>
      <p className="mt-1 font-mono text-xs text-zinc-500">
        GET {api.defaults.baseURL ?? "(sin baseURL)"}/productos
      </p>
      {error && <p className="mt-3 text-sm text-red-700">No pudimos traer las ofertas: {error}</p>}
      {!productos && !error && <p className="mt-3 text-sm text-zinc-500">Cargando ofertas…</p>}
      {productos && (
        <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {productos.slice(0, 4).map((p) => (
            <li key={p.id} className="flex justify-between rounded-lg bg-zinc-50 px-3 py-2 text-sm">
              <span>{p.nombre}</span>
              <strong>${p.precio.toLocaleString("es-AR")}</strong>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
