// components/backend/AxiosDemo.tsx
//
// Sección 2 · Consumiendo APIs como en la industria: Axios
//
// El mismo pedido hecho DOS veces, lado a lado: con fetch() nativo (clase 6) y con Axios.
// Cada experimento muestra, línea por línea, por dónde pasó el código (then o catch).
//
//   GET  → Axios ya te da el JSON en response.data (con fetch hay que hacer res.json()).
//   404  → fetch NO salta al catch: la promesa se resuelve igual. Axios sí salta.
//   POST → Axios convierte el objeto a JSON solo. fetch necesita JSON.stringify y headers.
//
// Abajo: los interceptores (código que corre en TODOS los pedidos) y el timeout.

"use client";

import axios, { type AxiosInstance } from "axios";
import { useState } from "react";
import CodeBlock from "@/components/estilos/CodeBlock";
import { api } from "@/lib/api";

type Linea = { tipo: "ok" | "error" | "info"; texto: string };
type Experimento = "get" | "404" | "post";

const experimentos: { id: Experimento; label: string }[] = [
  { id: "get", label: "GET /productos" },
  { id: "404", label: "GET /ruta-inexistente (404)" },
  { id: "post", label: "POST /productos" },
];

// El código que se ejecuta en cada caso (es el mismo que corre de verdad más abajo)
const codigoFetch: Record<Experimento, string> = {
  get: `try {
  const res = await fetch("/api/productos");
  const data = await res.json(); // paso extra
  console.log(data);
} catch (error) {
  console.log("Falló:", error);
}`,
  "404": `try {
  const res = await fetch("/api/ruta-inexistente");
  // ¡Falta chequear res.ok! (y es re fácil olvidarse)
  const data = await res.json();
  console.log(data);
} catch (error) {
  console.log("Falló:", error);
}`,
  post: `const res = await fetch("/api/productos", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ nombre: "Mouse", precio: 25000 }),
});
const data = await res.json();`,
};

const codigoAxios: Record<Experimento, string> = {
  get: `try {
  const { data } = await api.get("/productos");
  console.log(data); // ya es JSON
} catch (error) {
  console.log("Falló:", error);
}`,
  "404": `try {
  const { data } = await api.get("/ruta-inexistente");
  console.log(data);
} catch (error) {
  // 4xx y 5xx caen acá solitos
  console.log(error.response.status); // 404
}`,
  post: `// sin JSON.stringify, sin headers
const { data } = await api.post("/productos", {
  nombre: "Mouse",
  precio: 25000,
});`,
};

async function correrFetch(exp: Experimento): Promise<Linea[]> {
  const log: Linea[] = [];
  try {
    if (exp === "post") {
      const res = await fetch("/api/productos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre: "Mouse", precio: 25000 }),
      });
      log.push({ tipo: "info", texto: `then → res.status = ${res.status}, res.ok = ${res.ok}` });
      const data = await res.json();
      log.push({ tipo: "ok", texto: `res.json() → ${JSON.stringify(data)}` });
      return log;
    }

    const url = exp === "get" ? "/api/productos" : "/api/ruta-inexistente";
    const res = await fetch(url);
    if (exp === "404") {
      log.push({ tipo: "info", texto: "🤔 ¡No saltó al catch! La promesa se resolvió igual." });
    }
    log.push({ tipo: "info", texto: `then → res.status = ${res.status}, res.ok = ${res.ok}` });
    const data = await res.json(); // en el 404 llega una página HTML → esto explota
    log.push({ tipo: "ok", texto: `res.json() → ${Array.isArray(data) ? `${data.length} productos` : "ok"}` });
  } catch (error) {
    log.push({
      tipo: "error",
      texto: `catch → ${error instanceof Error ? `${error.name}: ${error.message}` : String(error)}`,
    });
    if (exp === "404") {
      log.push({
        tipo: "info",
        texto: "El error NO dice «404»: es res.json() intentando leer una página HTML como si fuera JSON.",
      });
    }
  }
  return log;
}

async function correrAxios(exp: Experimento): Promise<Linea[]> {
  const log: Linea[] = [];
  try {
    if (exp === "post") {
      const { data, status } = await api.post("/productos", { nombre: "Mouse", precio: 25000 });
      log.push({ tipo: "ok", texto: `then → status ${status}, data = ${JSON.stringify(data)}` });
      return log;
    }
    const { data, status } = await api.get(exp === "get" ? "/productos" : "/ruta-inexistente");
    log.push({
      tipo: "ok",
      texto: `then → status ${status}, data ya es JSON: ${Array.isArray(data) ? `${data.length} productos` : "ok"}`,
    });
  } catch (error) {
    if (axios.isAxiosError(error)) {
      log.push({ tipo: "error", texto: "🚨 Saltó directo al catch (como esperábamos)" });
      log.push({ tipo: "error", texto: `error.response.status = ${error.response?.status}` });
      log.push({ tipo: "info", texto: `error.message = "${error.message}"` });
    }
  }
  return log;
}

export default function AxiosDemo() {
  const [exp, setExp] = useState<Experimento>("get");
  const [resultado, setResultado] = useState<{ exp: Experimento; fetch: Linea[]; axios: Linea[] } | null>(null);
  const [corriendo, setCorriendo] = useState(false);

  async function correr() {
    setCorriendo(true);
    const [f, a] = await Promise.all([correrFetch(exp), correrAxios(exp)]);
    setResultado({ exp, fetch: f, axios: a });
    setCorriendo(false);
  }

  const visible = resultado?.exp === exp ? resultado : null;

  return (
    <div className="flex flex-col gap-8">
      {/* Las 3 ventajas */}
      <div className="flex flex-wrap gap-2">
        {["📦 JSON automático (response.data)", "🚨 Errores 4xx/5xx al catch", "📇 baseURL e interceptores"].map((b) => (
          <span key={b} className="rounded-full bg-pink-100 px-3 py-1 text-sm font-semibold text-pink-800">
            {b}
          </span>
        ))}
      </div>

      {/* Experimento lado a lado */}
      <div className="rounded-xl border border-zinc-200 p-4 sm:p-5">
        <p className="font-semibold">🧪 El mismo pedido, con fetch y con Axios</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {experimentos.map((e) => (
            <button
              key={e.id}
              onClick={() => setExp(e.id)}
              className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition ${
                exp === e.id ? "bg-zinc-900 text-white" : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
              }`}
            >
              {e.label}
            </button>
          ))}
          <button
            onClick={correr}
            disabled={corriendo}
            className="ml-auto rounded-lg bg-pink-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-pink-700 active:scale-95 disabled:bg-zinc-400"
          >
            {corriendo ? "Pidiendo…" : "▶ Ejecutar los dos"}
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Columna titulo="fetch() nativo" codigo={codigoFetch[exp]} lineas={visible?.fetch} />
          <Columna titulo="Axios (con lib/api.ts)" codigo={codigoAxios[exp]} lineas={visible?.axios} />
        </div>
        {exp === "post" && (
          <p className="mt-3 text-xs text-zinc-500">
            Cada ejecución agrega 2 «Mouse» a la base de datos de mentira. Los ves (y los podés borrar) en la sección 4.
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <CodeBlock title="lib/api.ts · la instancia centralizada">{`import axios from "axios";

export const api = axios.create({
  baseURL: "/api", // con Express: "http://localhost:4000/api"
  timeout: 5000,
});

// En cualquier componente:
import { api } from "@/lib/api";
const { data } = await api.get("/productos");`}</CodeBlock>
        <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-950">
          <p className="font-bold">📌 ¿Entonces fetch ya no se usa?</p>
          <p className="mt-1">
            ¡Sí se usa! En un <strong>Server Component</strong>, si querés aprovechar el <strong>caché de Next.js</strong>{" "}
            (<code>cache: &quot;force-cache&quot;</code>, <code>next: {"{ revalidate: 60 }"}</code>, clase 6), ahí sigue
            mandando <code>fetch()</code>: Next.js lo extiende y Axios no tiene esas opciones.
          </p>
          <p className="mt-2">
            Para pegarle a tu backend de Express, mandar formularios, manejar tokens y tener el código limpio,{" "}
            <strong>Axios brilla</strong>.
          </p>
          <p className="mt-2 text-xs">
            📇 Es como guardar a tu amigo en contactos con marcado rápido: no volvés a marcar el código de área y el
            número completo cada vez.
          </p>
        </div>
      </div>

      <Interceptores />
      <Timeout />
    </div>
  );
}

function Columna({ titulo, codigo, lineas }: { titulo: string; codigo: string; lineas?: Linea[] }) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <CodeBlock title={titulo}>{codigo}</CodeBlock>
      <Consola lineas={lineas} />
    </div>
  );
}

function Consola({ lineas, vacio = "Tocá «Ejecutar» para ver qué pasa." }: { lineas?: Linea[]; vacio?: string }) {
  const colores = { ok: "text-emerald-700", error: "text-red-700", info: "text-zinc-600" } as const;
  return (
    <div className="min-h-20 rounded-lg border border-zinc-200 bg-zinc-50 p-3 font-mono text-xs">
      {lineas ? (
        lineas.map((l, i) => (
          <p key={i} className={`break-words ${colores[l.tipo]}`}>
            {l.texto}
          </p>
        ))
      ) : (
        <p className="text-zinc-400">{vacio}</p>
      )}
    </div>
  );
}

// ─── Interceptores ──────────────────────────────────────────────────────────────────────
function Interceptores() {
  const [conRequest, setConRequest] = useState(true);
  const [conResponse, setConResponse] = useState(true);
  const [lineas, setLineas] = useState<Linea[]>();

  async function probar() {
    const log: Linea[] = [];
    // Armamos una instancia NUEVA en cada clic, con los interceptores que elegiste
    const cliente: AxiosInstance = axios.create({ baseURL: "/api" });

    if (conRequest) {
      cliente.interceptors.request.use((config) => {
        config.headers.Authorization = "Bearer abc123";
        config.headers["X-Clase"] = "9";
        log.push({ tipo: "info", texto: `→ [interceptor request] ${config.method?.toUpperCase()} ${config.url}: agrego Authorization y X-Clase` });
        return config;
      });
    }
    if (conResponse) {
      const inicio = performance.now();
      cliente.interceptors.response.use((res) => {
        log.push({ tipo: "info", texto: `← [interceptor response] ${res.status} en ${Math.round(performance.now() - inicio)} ms` });
        return res;
      });
    }

    const { data } = await cliente.get("/eco"); // ← fijate: acá no escribimos ningún header
    log.push({ tipo: "ok", texto: `El servidor recibió → Authorization: ${data.authorization}` });
    log.push({ tipo: "ok", texto: `El servidor recibió → X-Clase: ${data["x-clase"]}` });
    setLineas(log);
  }

  return (
    <div className="rounded-xl border border-zinc-200 p-4 sm:p-5">
      <p className="font-semibold">🛂 Interceptores: código que corre en TODOS los pedidos</p>
      <p className="mt-1 text-sm text-zinc-600">
        Se configuran una vez y ya: adjuntar el token, medir tiempos, loguear errores… sin tocar cada{" "}
        <code>api.get</code> de la app.
      </p>
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <CodeBlock title="lib/api.ts">{`// Antes de que SALGA cada pedido
api.interceptors.request.use((config) => {
  config.headers.Authorization = "Bearer abc123";
  return config;
});

// Antes de que LLEGUE cada respuesta a tu código
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) console.log("Sesión vencida");
    return Promise.reject(err);
  },
);`}</CodeBlock>
        <div className="flex min-w-0 flex-col gap-3">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={conRequest} onChange={(e) => setConRequest(e.target.checked)} className="size-4 accent-pink-600" />
            Interceptor de <strong>request</strong> (agrega 2 headers)
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={conResponse} onChange={(e) => setConResponse(e.target.checked)} className="size-4 accent-pink-600" />
            Interceptor de <strong>response</strong> (mide el tiempo)
          </label>
          <button
            onClick={probar}
            className="self-start rounded-lg bg-pink-600 px-4 py-2 font-mono text-xs font-semibold text-white hover:bg-pink-700 active:scale-95"
          >
            ▶ cliente.get(&quot;/eco&quot;)
          </button>
          <Consola lineas={lineas} vacio="/api/eco te devuelve los headers que le llegaron." />
        </div>
      </div>
    </div>
  );
}

// ─── Timeout ────────────────────────────────────────────────────────────────────────────
function Timeout() {
  const [lineas, setLineas] = useState<Linea[]>();
  const [esperando, setEsperando] = useState(false);

  async function probar(timeout: number) {
    setEsperando(true);
    setLineas([{ tipo: "info", texto: `Pidiendo /productos?demora=3000 con timeout: ${timeout}…` }]);
    const inicio = performance.now();
    try {
      const { data } = await api.get("/productos?demora=3000", { timeout });
      setLineas([{ tipo: "ok", texto: `then → llegaron ${data.length} productos en ${Math.round(performance.now() - inicio)} ms` }]);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setLineas([
          { tipo: "error", texto: `catch → error.code = "${error.code}" a los ${Math.round(performance.now() - inicio)} ms` },
          { tipo: "info", texto: `error.message = "${error.message}"` },
        ]);
      }
    } finally {
      setEsperando(false);
    }
  }

  return (
    <div className="rounded-xl border border-zinc-200 p-4 sm:p-5">
      <p className="font-semibold">⏱️ Timeout: no esperar para siempre</p>
      <p className="mt-1 text-sm text-zinc-600">
        El endpoint tarda 3 segundos en responder. Con <code>timeout: 1000</code>, Axios corta al segundo y salta al
        catch. (Con fetch tendrías que armarlo a mano con un <code>AbortController</code>.)
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          onClick={() => probar(1000)}
          disabled={esperando}
          className="rounded-lg bg-zinc-900 px-3 py-2 font-mono text-xs font-semibold text-white hover:bg-zinc-700 disabled:bg-zinc-400"
        >
          timeout: 1000
        </button>
        <button
          onClick={() => probar(5000)}
          disabled={esperando}
          className="rounded-lg bg-zinc-900 px-3 py-2 font-mono text-xs font-semibold text-white hover:bg-zinc-700 disabled:bg-zinc-400"
        >
          timeout: 5000
        </button>
      </div>
      <div className="mt-3">
        <Consola lineas={lineas} vacio="Elegí un timeout." />
      </div>
    </div>
  );
}
