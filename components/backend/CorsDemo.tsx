// components/backend/CorsDemo.tsx
//
// Sección 3 · Backend externo, CORS y el truco de Next.js
//
// Tres caminos para pedirle productos al "backend externo" (app/api/externo/productos/route.ts):
//   1) Desde el NAVEGADOR, sin permiso de CORS        → 🚫 el navegador bloquea la respuesta
//   2) Desde el NAVEGADOR, con el header de CORS       → ✅ solución 1 (habilitar CORS en Express)
//   3) Desde el SERVIDOR de Next.js (Server Action)    → ✅ solución 2: entre servidores no hay CORS
//
// ¿Cómo hay un error de CORS de verdad sin otro servidor? Para el navegador, "localhost" y
// "127.0.0.1" son ORÍGENES DISTINTOS. Si estás en localhost, le pedimos a 127.0.0.1 (y al revés).

"use client";

import axios from "axios";
import { useState } from "react";
import CodeBlock from "@/components/estilos/CodeBlock";
import { pedirAlBackendDesdeElServidor } from "@/app/backend/actions";

type Camino = "sin-cors" | "con-cors" | "servidor";
type Resultado = { ok: boolean; titulo: string; detalle: string };

// El "otro" origen: mismo puerto, otro nombre de host
function origenExterno() {
  const { protocol, hostname, port } = window.location;
  const otroHost = hostname === "localhost" ? "127.0.0.1" : "localhost";
  return `${protocol}//${otroHost}${port ? `:${port}` : ""}`;
}

export default function CorsDemo() {
  const [resultados, setResultados] = useState<Partial<Record<Camino, Resultado>>>({});
  const [cargando, setCargando] = useState<Camino | null>(null);
  const [origenes, setOrigenes] = useState<{ pagina: string; externo: string } | null>(null);

  async function probar(camino: Camino) {
    setCargando(camino);
    const externo = origenExterno();
    setOrigenes({ pagina: window.location.origin, externo });

    let resultado: Resultado;
    if (camino === "servidor") {
      const r = await pedirAlBackendDesdeElServidor(); // ← corre en el servidor de Next.js
      resultado = r.ok
        ? {
            ok: true,
            titulo: `✅ ${r.status} OK · llegaron ${r.data.productos.length} productos`,
            detalle: `El servidor de Next.js le pidió a ${r.url}. Esa URL nunca llegó a tu navegador: mirá la pestaña Network, solo vas a ver la Server Action.`,
          }
        : { ok: false, titulo: "Falló", detalle: r.mensaje };
    } else {
      const url = `${externo}/api/externo/productos${camino === "con-cors" ? "?cors=si" : ""}`;
      try {
        const { data } = await axios.get(url, { timeout: 5000 });
        // (Ese header no lo podemos leer desde JS: el navegador lo usa y no nos lo muestra.
        // Lo ves en DevTools → Network → el pedido → Headers.)
        resultado = {
          ok: true,
          titulo: `✅ 200 OK · llegaron ${data.productos.length} productos`,
          detalle: `El servidor respondió con el header Access-Control-Allow-Origin: ${window.location.origin}. El navegador vio el permiso y la dejó pasar. (Miralo en DevTools → Network → Headers.)`,
        };
      } catch (error) {
        resultado = {
          ok: false,
          titulo: `🚫 Bloqueado por CORS · error.message = "${axios.isAxiosError(error) ? error.message : "?"}"`,
          detalle:
            "Axios no recibe ni el status: el navegador le esconde la respuesta. Abrí la consola (F12) y vas a ver el clásico error rojo de CORS.",
        };
      }
    }

    setResultados((prev) => ({ ...prev, [camino]: resultado }));
    setCargando(null);
  }

  const pagina = origenes?.pagina ?? "http://localhost:3000";
  const externo = origenes?.externo ?? "http://127.0.0.1:3000";

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-xl bg-zinc-100 p-4 text-sm text-zinc-700">
        <p>
          🧪 <strong>El truco de esta demo:</strong> para el navegador, <code>localhost</code> y <code>127.0.0.1</code> son
          orígenes distintos, aunque sean la misma compu. Esta página está en <code>{pagina}</code> y el «backend externo»
          lo llamamos en <code>{externo}</code>, como si fuera tu Express en <code>:4000</code>.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <Flujo
          numero={1}
          origen="🌐 Navegador (Client Component)"
          destino="API externa"
          codigo={`axios.get("${externo}/api/externo/productos")`}
          boton="Pedir desde el navegador"
          onProbar={() => probar("sin-cors")}
          cargando={cargando === "sin-cors"}
          resultado={resultados["sin-cors"]}
        />
        <Flujo
          numero={2}
          origen="🌐 Navegador (Client Component)"
          destino="API externa con CORS habilitado"
          codigo={`axios.get("${externo}/api/externo/productos?cors=si")`}
          boton="Pedir con CORS habilitado"
          onProbar={() => probar("con-cors")}
          cargando={cargando === "con-cors"}
          resultado={resultados["con-cors"]}
        />
        <Flujo
          numero={3}
          origen="🖥️ Servidor de Next.js (Server Action)"
          destino="API externa"
          codigo={`// app/backend/actions.ts ("use server")\nawait axios.get("http://localhost:4000/api/productos")`}
          boton="Pedir desde el servidor"
          onProbar={() => probar("servidor")}
          cargando={cargando === "servidor"}
          resultado={resultados.servidor}
        />
      </div>

      {/* El error de Chrome, para reconocerlo */}
      <div className="rounded-lg border border-red-200 bg-red-50 p-3 font-mono text-xs text-red-700">
        <p className="font-sans text-xs font-semibold text-red-900">Así se ve en la consola de Chrome:</p>
        <p className="mt-1 break-words">
          ❌ Access to XMLHttpRequest at &apos;http://localhost:4000/api/productos&apos; from origin
          &apos;http://localhost:3000&apos; has been blocked by CORS policy: No &apos;Access-Control-Allow-Origin&apos;
          header is present on the requested resource.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <CodeBlock title="Solución 1 · En tu Express (npm install cors)">{`import cors from "cors";

app.use(cors({
  origin: "http://localhost:3000", // tu frontend
  credentials: true,               // si usás cookies
}));`}</CodeBlock>
        <CodeBlock title="Solución 2 · Server Component (¡sin CORS!)">{`// app/productos/page.tsx  (sin "use client")
import { api } from "@/lib/api";

export default async function ProductosPage() {
  const { data } = await api.get("/productos");
  return <Lista items={data} />;
}`}</CodeBlock>
      </div>

      <p className="rounded-xl bg-sky-50 p-4 text-sm text-sky-950">
        👮 CORS es el <strong>guardia de seguridad del edificio</strong> (el navegador), que no te deja recibir paquetes
        de desconocidos. Si dos oficinas hablan por el <strong>teléfono interno</strong> (servidor a servidor: Next.js →
        Express), el guardia ni se entera. Por eso Axios funciona igual en el navegador y en el servidor: podés usar la
        misma instancia en Server Components y Server Actions y olvidarte de CORS.
      </p>
    </div>
  );
}

function Flujo({
  numero,
  origen,
  destino,
  codigo,
  boton,
  onProbar,
  cargando,
  resultado,
}: {
  numero: number;
  origen: string;
  destino: string;
  codigo: string;
  boton: string;
  onProbar: () => void;
  cargando: boolean;
  resultado?: Resultado;
}) {
  const borde = !resultado ? "border-zinc-200" : resultado.ok ? "border-emerald-300 bg-emerald-50/40" : "border-red-300 bg-red-50/40";
  return (
    <div className={`rounded-xl border-2 p-4 transition ${borde}`}>
      <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
        <span className="flex size-6 items-center justify-center rounded-full bg-zinc-900 text-xs text-white">{numero}</span>
        <span className="rounded-md bg-white px-2 py-1 shadow-sm">{origen}</span>
        <span className={resultado ? (resultado.ok ? "text-emerald-600" : "text-red-600") : "text-zinc-400"} aria-hidden>
          {resultado ? (resultado.ok ? "━━✔━━▶" : "━━✖━━▶") : "━━━━━▶"}
        </span>
        <span className="rounded-md bg-white px-2 py-1 shadow-sm">🏭 {destino}</span>
      </div>
      <pre className="mt-3 overflow-x-auto rounded-md bg-zinc-900 px-3 py-2 font-mono text-xs text-emerald-300">{codigo}</pre>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-start">
        <button
          onClick={onProbar}
          disabled={cargando}
          className="shrink-0 rounded-lg bg-pink-600 px-3 py-2 text-sm font-semibold text-white hover:bg-pink-700 active:scale-95 disabled:bg-zinc-400"
        >
          {cargando ? "Pidiendo…" : boton}
        </button>
        {resultado && (
          <div className="min-w-0 text-sm">
            <p className={`break-words font-semibold ${resultado.ok ? "text-emerald-800" : "text-red-800"}`}>{resultado.titulo}</p>
            <p className="mt-0.5 text-zinc-600">{resultado.detalle}</p>
          </div>
        )}
      </div>
    </div>
  );
}
