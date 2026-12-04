// components/backend/MiniPostman.tsx
//
// Sección 4 · Un "mini Postman" para pegarle a NUESTRA API (app/api/productos).
// Elegís el método, la ruta y el body, y ves el status y el JSON que responde el Route Handler.
//
// Usamos Axios con validateStatus: () => true. Eso le dice "no saltes al catch con los 4xx/5xx":
// acá queremos MOSTRAR cualquier respuesta, como hace Postman. (En tu app normalmente NO lo usás.)

"use client";

import axios from "axios";
import { useState } from "react";
import { restablecer } from "@/app/backend/actions";

type Metodo = "GET" | "POST" | "DELETE";

const presets: { metodo: Metodo; ruta: string; body?: string; nota: string }[] = [
  { metodo: "GET", ruta: "/api/productos", nota: "La lista completa" },
  { metodo: "GET", ruta: "/api/productos/2", nota: "Uno solo: params.id = \"2\"" },
  { metodo: "GET", ruta: "/api/productos/999", nota: "No existe → 404" },
  { metodo: "POST", ruta: "/api/productos", body: '{ "nombre": "Gorra Flamingo", "precio": 9000 }', nota: "Crear → 201" },
  { metodo: "POST", ruta: "/api/productos", body: '{ "nombre": "" }', nota: "Body inválido → 400" },
  { metodo: "DELETE", ruta: "/api/productos/2", nota: "Pide sesión → 401 (sección 8)" },
];

const colorMetodo: Record<Metodo, string> = {
  GET: "text-emerald-600",
  POST: "text-amber-600",
  DELETE: "text-red-600",
};

export default function MiniPostman() {
  const [metodo, setMetodo] = useState<Metodo>("GET");
  const [ruta, setRuta] = useState("/api/productos");
  const [body, setBody] = useState("");
  const [respuesta, setRespuesta] = useState<{ status: number; ms: number; data: unknown } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  function usarPreset(p: (typeof presets)[number]) {
    setMetodo(p.metodo);
    setRuta(p.ruta);
    setBody(p.body ?? "");
    setRespuesta(null);
    setError(null);
  }

  async function enviar() {
    setError(null);
    let data: unknown = undefined;
    if (metodo === "POST") {
      try {
        data = JSON.parse(body || "{}");
      } catch {
        setError("El body no es un JSON válido (¿te falta alguna comilla?)");
        return;
      }
    }

    setEnviando(true);
    const inicio = performance.now();
    try {
      const res = await axios.request({ method: metodo, url: ruta, data, validateStatus: () => true });
      setRespuesta({ status: res.status, ms: Math.round(performance.now() - inicio), data: res.data });
    } catch (err) {
      setError(axios.isAxiosError(err) ? err.message : "Error desconocido");
    } finally {
      setEnviando(false);
    }
  }

  async function reiniciar() {
    const lista = await restablecer(); // Server Action
    setRespuesta({ status: 200, ms: 0, data: { mensaje: "Base de datos restablecida", productos: lista } });
  }

  const colorStatus = !respuesta
    ? ""
    : respuesta.status < 300
      ? "bg-emerald-100 text-emerald-800"
      : respuesta.status < 500
        ? "bg-amber-100 text-amber-800"
        : "bg-red-100 text-red-800";

  return (
    <div className="rounded-xl border-2 border-zinc-900 p-4 sm:p-5">
      <p className="font-semibold">📮 Mini Postman: probá la API en vivo</p>

      <div className="mt-3 flex flex-wrap gap-2">
        {presets.map((p) => (
          <button
            key={`${p.metodo}-${p.ruta}-${p.nota}`}
            onClick={() => usarPreset(p)}
            className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-left text-xs hover:border-pink-300 hover:bg-pink-50"
          >
            <span className={`font-mono font-bold ${colorMetodo[p.metodo]}`}>{p.metodo}</span>{" "}
            <span className="font-mono">{p.ruta}</span>
            <span className="block text-zinc-500">{p.nota}</span>
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <label htmlFor="postman-metodo" className="sr-only">
          Método
        </label>
        <select
          id="postman-metodo"
          value={metodo}
          onChange={(e) => setMetodo(e.target.value as Metodo)}
          className={`rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-sm font-bold ${colorMetodo[metodo]}`}
        >
          <option>GET</option>
          <option>POST</option>
          <option>DELETE</option>
        </select>
        <label htmlFor="postman-ruta" className="sr-only">
          Ruta
        </label>
        <input
          id="postman-ruta"
          value={ruta}
          onChange={(e) => setRuta(e.target.value)}
          className="min-w-0 flex-1 rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-sm"
        />
        <button
          onClick={enviar}
          disabled={enviando}
          className="rounded-lg bg-pink-600 px-5 py-2 text-sm font-semibold text-white hover:bg-pink-700 active:scale-95 disabled:bg-zinc-400"
        >
          {enviando ? "Enviando…" : "Send"}
        </button>
      </div>

      {metodo === "POST" && (
        <div className="mt-2">
          <label htmlFor="postman-body" className="text-xs font-medium text-zinc-600">
            Body (JSON)
          </label>
          <textarea
            id="postman-body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={2}
            className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-xs"
          />
        </div>
      )}

      {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      {respuesta && (
        <div className="mt-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className={`rounded-md px-2 py-1 font-mono font-bold ${colorStatus}`}>Status {respuesta.status}</span>
            {respuesta.ms > 0 && <span className="text-zinc-500">{respuesta.ms} ms</span>}
          </div>
          <pre className="mt-2 max-h-72 overflow-auto rounded-lg bg-zinc-900 p-3 font-mono text-xs text-emerald-300">
            {JSON.stringify(respuesta.data, null, 2)}
          </pre>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-zinc-500">
        <button onClick={reiniciar} className="font-semibold text-pink-700 hover:underline">
          ↺ Restablecer la base de datos
        </button>
        <a href="/api/productos" target="_blank" className="font-semibold text-pink-700 hover:underline">
          Abrir /api/productos en otra pestaña ↗
        </a>
        <span>Los cambios viven en la memoria del servidor: se borran al reiniciar npm run dev.</span>
      </div>
    </div>
  );
}
