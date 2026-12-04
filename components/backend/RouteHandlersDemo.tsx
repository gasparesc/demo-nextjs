// components/backend/RouteHandlersDemo.tsx
//
// Sección 4 · Pasando el backend a Next.js: Route Handlers (route.ts)
//
// Arriba: el mismo endpoint en Express y en Next.js, lado a lado, y el árbol de carpetas.
// Abajo: un "mini Postman" (MiniPostman.tsx) para pegarle de verdad a nuestra API.
//
// Es un Server Component: solo muestra código. La parte interactiva es MiniPostman.

import CodeBlock from "@/components/estilos/CodeBlock";
import MiniPostman from "./MiniPostman";

export default function RouteHandlersDemo() {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid items-center gap-4 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <CodeBlock title="Express (el módulo anterior)">{`app.get("/api/productos", (req, res) => {
  res.json(productos);
});

app.post("/api/productos", (req, res) => {
  const nuevo = crear(req.body);
  res.status(201).json({ creado: nuevo });
});`}</CodeBlock>
        <p className="text-center text-2xl text-pink-500" aria-hidden>
          <span className="hidden lg:inline">⇄</span>
          <span className="lg:hidden">⇅</span>
        </p>
        <CodeBlock title="Next.js · app/api/productos/route.ts">{`import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(productos);
}

export async function POST(req: Request) {
  const body = await req.json();
  const nuevo = crear(body);
  return NextResponse.json({ creado: nuevo }, { status: 201 });
}`}</CodeBlock>
      </div>

      <p className="rounded-xl bg-zinc-100 p-4 text-sm text-zinc-700">
        🚚 Migrar de Express a <code>route.ts</code> es como <strong>mudarte de oficina con los mismos muebles</strong>: la
        lógica y la consulta a la base de datos son las mismas. Solo cambia el cartel de la puerta (
        <code>export async function GET</code>), cómo recibís el pedido (<code>req.json()</code>) y cómo respondés (
        <code>NextResponse.json()</code>).
      </p>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl bg-zinc-900 p-4 font-mono text-xs leading-relaxed text-zinc-200">
          <p className="mb-2 font-sans text-sm font-semibold text-pink-300">La carpeta es la URL</p>
          <p>app/</p>
          <p>└── api/</p>
          <p>&nbsp;&nbsp;&nbsp;&nbsp;└── productos/</p>
          <p>
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;├── <span className="font-bold text-yellow-300">route.ts</span>{" "}
            <span className="text-zinc-500">→ GET · POST /api/productos</span>
          </p>
          <p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;└── [id]/</p>
          <p>
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;└──{" "}
            <span className="font-bold text-yellow-300">route.ts</span>{" "}
            <span className="text-zinc-500">→ GET · DELETE /api/productos/42</span>
          </p>
          <p className="mt-3 font-sans text-zinc-400">
            ⚠️ En una misma carpeta no pueden convivir <code>page.tsx</code> y <code>route.ts</code>.
          </p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-zinc-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-100 text-zinc-600">
              <tr>
                <th className="px-3 py-2 font-medium">¿Qué uso?</th>
                <th className="px-3 py-2 font-medium">Cuándo</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-zinc-100 align-top">
                <td className="px-3 py-2 font-semibold">Server Actions</td>
                <td className="px-3 py-2 text-zinc-600">
                  Formularios y cambios desde <strong>tu propia UI</strong> de Next.js (clase 7).
                </td>
              </tr>
              <tr className="border-t border-zinc-100 align-top">
                <td className="px-3 py-2 font-semibold">Route Handlers</td>
                <td className="px-3 py-2 text-zinc-600">
                  Una <strong>API REST</strong> que consuma otra app (móvil, otro equipo), consumirla con Axios, o recibir{" "}
                  <strong>webhooks</strong>: <code>app/api/webhooks/mercadopago/route.ts</code> recibe el aviso de «pago
                  aprobado» de Mercado Pago.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <MiniPostman />
    </div>
  );
}
