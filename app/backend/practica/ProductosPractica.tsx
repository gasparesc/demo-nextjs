// app/backend/practica/ProductosPractica.tsx
//
// 🧩 PRÁCTICA (clase 9) · PARTE A: la lista de productos y el formulario para agregar.
// Lleva "use client" porque reacciona a clics y guarda cosas en useState.
//
// Hoy los tres botones solo escriben en la consola. En el PASO 3 los conectás a TU API
// (la que creás en el PASO 1) usando TU instancia de Axios (la del PASO 2).

"use client";

import { useState } from "react";

// PASO 3 · Importá tu instancia de Axios y la función que reconoce sus errores:
// import axios from "axios";
// import { api } from "./api";

type Producto = { id: number; nombre: string; precio: number };

export default function ProductosPractica() {
  // setProductos y setMensaje los vas a usar en el PASO 3. Hasta entonces, el linter avisa que
  // "no se usan": por eso está esta línea de abajo (borrala cuando termines el paso 3).
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [productos, setProductos] = useState<Producto[]>([]);
  const [nombre, setNombre] = useState("");
  const [precio, setPrecio] = useState("");
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [mensaje, setMensaje] = useState("");

  async function cargar() {
    // PASO 3 · Reemplazá este console.log por:
    //   const { data } = await api.get("/productos");
    //   setProductos(data);
    console.log("Todavía no pido nada");
  }

  async function agregar(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // PASO 3 · Reemplazá este console.log por:
    //   await api.post("/productos", { nombre, precio: Number(precio) });
    //   setNombre("");
    //   setPrecio("");
    //   await cargar();
    console.log("Todavía no mando nada:", { nombre, precio });
  }

  async function probarError() {
    // PASO 3 · Reemplazá este console.log por un try/catch:
    //   try {
    //     await api.get("/ruta-inexistente");
    //   } catch (error) {
    //     if (axios.isAxiosError(error)) {
    //       setMensaje(`Saltó al catch con status ${error.response?.status}`);
    //     }
    //   }
    console.log("Todavía no pruebo nada");
  }

  return (
    <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2">
      <div className="min-w-0">
        <div className="flex flex-wrap gap-2">
          <button onClick={cargar} className="rounded-lg bg-pink-600 px-4 py-2 text-sm font-semibold text-white hover:bg-pink-700">
            Cargar productos
          </button>
          <button onClick={probarError} className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-semibold hover:bg-zinc-100">
            Probar /ruta-inexistente
          </button>
        </div>
        {mensaje && <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">{mensaje}</p>}
        <ul className="mt-4 divide-y divide-zinc-100 text-sm">
          {productos.length === 0 && <li className="py-2 text-zinc-500">Todavía no hay productos en pantalla.</li>}
          {productos.map((p) => (
            <li key={p.id} className="flex justify-between gap-3 py-2">
              <span>{p.nombre}</span>
              <span className="font-medium">${p.precio}</span>
            </li>
          ))}
        </ul>
      </div>

      <form onSubmit={agregar} className="flex flex-col gap-3 rounded-xl bg-zinc-50 p-4">
        <p className="font-semibold">Agregar producto</p>
        <input
          aria-label="Nombre"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Nombre (ej: Gorra Flamingo)"
          className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm"
        />
        <input
          aria-label="Precio"
          type="number"
          value={precio}
          onChange={(e) => setPrecio(e.target.value)}
          placeholder="Precio (ej: 9000)"
          className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm"
        />
        <button type="submit" className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-700">
          Agregar
        </button>
      </form>
    </div>
  );
}
