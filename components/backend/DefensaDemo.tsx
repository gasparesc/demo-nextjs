// components/backend/DefensaDemo.tsx
//
// Sección 8 · Regla de oro de seguridad + radar moderno
//
// Regla de oro: el proxy es la PRIMERA barrera, no la única. Dos experimentos para probarlo:
//
//   😈 Ataque con "Postman": alguien se saltea la UI y manda DELETE directo a la API, sin cookie.
//      - /api/inseguro/productos/3 no valida → ¡lo borra!
//      - /api/productos/3 valida la sesión   → 401
//      (Usamos fetch con credentials: "omit": así el navegador NO manda tus cookies, igual que Postman.)
//
//   🍪 Cookie falsificada: creás a mano una cookie "sesion" con cualquier valor.
//      El proxy solo mira si EXISTE → te deja pasar. La página y la API validan el token → te rechazan.

"use client";

import axios from "axios";
import { useEffect, useState } from "react";
import CodeBlock from "@/components/estilos/CodeBlock";
import { estadoSesion, restablecer } from "@/app/backend/actions";
import type { ProductoApi } from "@/lib/db-productos";

type Respuesta = { titulo: string; status: number; cuerpo: unknown };

export default function DefensaDemo() {
  const [productos, setProductos] = useState<ProductoApi[] | null>(null);
  const [id, setId] = useState("3");
  const [respuestas, setRespuestas] = useState<Respuesta[]>([]);
  const [falsa, setFalsa] = useState<string[]>([]);

  async function cargar() {
    const { data } = await axios.get<ProductoApi[]>("/api/productos");
    setProductos(data);
  }

  useEffect(() => {
    axios.get<ProductoApi[]>("/api/productos").then(({ data }) => setProductos(data));
  }, []);

  // Simula Postman: un DELETE "pelado", sin las cookies del navegador
  async function atacar(ruta: string, titulo: string) {
    const res = await fetch(ruta, { method: "DELETE", credentials: "omit" });
    const cuerpo = await res.json().catch(() => null);
    setRespuestas((prev) => [{ titulo, status: res.status, cuerpo }, ...prev].slice(0, 4));
    await cargar();
  }

  async function reiniciar() {
    setProductos(await restablecer());
    setRespuestas([]);
  }

  // ─── Cookie falsificada ───
  async function falsificar() {
    const { usuario } = await estadoSesion();
    if (usuario) {
      setFalsa([
        `⚠️ Tenés una sesión real (${usuario.nombre}). Cerrala primero (sección 6): JS no puede pisar una cookie HttpOnly.`,
      ]);
      return;
    }
    document.cookie = "sesion=soy-un-hacker; path=/; samesite=lax";
    setFalsa(['🍪 document.cookie = "sesion=soy-un-hacker"  →  ahora tenés una cookie "sesion" (falsa)']);
  }

  async function probarPanel() {
    const res = await fetch("/backend/panel", { cache: "no-store" });
    const final = new URL(res.url);
    setFalsa((prev) => [
      ...prev,
      `GET /backend/panel → terminaste en ${final.pathname + final.search}`,
      final.search.includes("sesion-invalida")
        ? "   🛂 el proxy te dejó pasar (vio una cookie) · 🔐 la página validó el token y te sacó"
        : "   (¿no falsificaste la cookie? El proxy te frenó en la puerta)",
    ]);
  }

  async function probarApi() {
    const res = await fetch("/api/productos/1", { method: "DELETE" }); // ← acá SÍ viaja la cookie (falsa)
    setFalsa((prev) => [...prev, `DELETE /api/productos/1 con la cookie → ${res.status} ${res.status === 401 ? "· la API tampoco se la cree" : ""}`]);
    await cargar();
  }

  function borrarFalsa() {
    document.cookie = "sesion=; path=/; max-age=0";
    setFalsa(["🧹 Cookie falsa borrada"]);
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Defensa en profundidad */}
      <div className="rounded-xl border-2 border-amber-400 bg-amber-50 p-5">
        <p className="font-bold text-amber-950">⚠️ Defensa en profundidad</p>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="rounded-lg bg-white p-3 text-sm">
            <p className="font-semibold">🚪 Capa 1 · Proxy (la puerta de entrada)</p>
            <p className="mt-1 text-zinc-600">
              Chequeo rápido: ¿hay cookie? Redirige al login antes de dibujar nada. Es para la <strong>UX</strong>.
            </p>
          </div>
          <div className="rounded-lg bg-white p-3 text-sm">
            <p className="font-semibold">🔐 Capa 2 · Validación real (la caja fuerte)</p>
            <p className="mt-1 text-zinc-600">
              En cada Server Action, Route Handler, página privada o backend: ¿el token es <strong>válido</strong>? Antes
              de devolver o borrar datos.
            </p>
          </div>
        </div>
        <p className="mt-3 text-sm text-amber-950">
          🏢 El proxy es el <strong>portero del edificio</strong>: frena a los desconocidos en la entrada. Pero igual cerrás
          con llave la puerta de tu departamento, por si alguien se coló por la escalera.
        </p>
      </div>

      {/* Ataque con Postman */}
      <div className="rounded-xl border-2 border-zinc-900 p-4 sm:p-5">
        <p className="font-semibold">😈 Escenario de ataque: «abro Postman y mando un DELETE»</p>
        <p className="mt-1 text-sm text-zinc-600">
          El atacante nunca entra a <code>/backend/panel</code> (el proxy lo frenaría). Le pega directo a la API, sin
          cookie.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <div className="min-w-0">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">Productos en la base de datos</p>
              <button onClick={reiniciar} className="text-xs font-semibold text-pink-700 hover:underline">
                ↺ Restablecer
              </button>
            </div>
            <ul className="mt-2 divide-y divide-zinc-100 rounded-lg border border-zinc-200 text-sm">
              {productos === null && <li className="p-2 text-zinc-400">Cargando…</li>}
              {productos?.map((p) => (
                <li key={p.id} className="flex gap-2 p-2">
                  <span className="font-mono text-xs text-zinc-400">#{p.id}</span>
                  {p.nombre}
                </li>
              ))}
              {productos?.length === 0 && <li className="p-2 text-zinc-400">¡Se borró todo!</li>}
            </ul>
          </div>

          <div className="flex min-w-0 flex-col gap-3">
            <label className="flex items-center gap-2 text-sm">
              ID a borrar:
              <input
                value={id}
                onChange={(e) => setId(e.target.value)}
                className="w-20 rounded-md border border-zinc-300 px-2 py-1 font-mono text-sm"
              />
            </label>
            <button
              onClick={() => atacar(`/api/inseguro/productos/${id}`, "Endpoint SIN validar")}
              className="rounded-lg bg-red-600 px-3 py-2 text-left font-mono text-xs font-semibold text-white hover:bg-red-700 active:scale-95"
            >
              DELETE /api/inseguro/productos/{id} <span className="font-sans font-normal">(no valida)</span>
            </button>
            <button
              onClick={() => atacar(`/api/productos/${id}`, "Endpoint que valida la sesión")}
              className="rounded-lg bg-emerald-700 px-3 py-2 text-left font-mono text-xs font-semibold text-white hover:bg-emerald-800 active:scale-95"
            >
              DELETE /api/productos/{id} <span className="font-sans font-normal">(valida el token)</span>
            </button>
            {respuestas.map((r, i) => (
              <div
                key={i}
                className={`rounded-lg p-3 text-xs ${r.status < 300 ? "bg-red-50 text-red-900" : "bg-emerald-50 text-emerald-900"}`}
              >
                <p className="font-semibold">
                  {r.titulo} → {r.status} {r.status < 300 ? "😱 ¡lo borró!" : "🛡️ rechazado"}
                </p>
                <p className="mt-1 break-all font-mono">{JSON.stringify(r.cuerpo)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Cookie falsificada */}
      <div className="rounded-xl border border-zinc-200 p-4 sm:p-5">
        <p className="font-semibold">🍪 Experimento: falsificar la cookie de sesión</p>
        <p className="mt-1 text-sm text-zinc-600">
          El proxy solo se fija si la cookie <strong>existe</strong>. ¿Alcanza con inventar una?
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={falsificar} className="rounded-lg bg-zinc-900 px-3 py-2 text-xs font-semibold text-white hover:bg-zinc-700">
            1. Falsificar cookie
          </button>
          <button onClick={probarPanel} className="rounded-lg bg-zinc-900 px-3 py-2 text-xs font-semibold text-white hover:bg-zinc-700">
            2. Pedir /backend/panel
          </button>
          <button onClick={probarApi} className="rounded-lg bg-zinc-900 px-3 py-2 text-xs font-semibold text-white hover:bg-zinc-700">
            3. DELETE a la API
          </button>
          <button onClick={borrarFalsa} className="rounded-lg border border-zinc-300 px-3 py-2 text-xs font-semibold hover:bg-zinc-100">
            🧹 Borrar la cookie falsa
          </button>
        </div>
        {falsa.length > 0 && (
          <div className="mt-3 rounded-lg bg-zinc-900 p-3 font-mono text-xs text-zinc-200">
            {falsa.map((l, i) => (
              <p key={i} className="whitespace-pre-wrap break-words">
                {l}
              </p>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <CodeBlock title="Capa 2 en un Route Handler">{`import { cookies } from "next/headers";

export async function DELETE(req: Request) {
  const token = (await cookies()).get("token");
  if (!token) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  // ...y validar que el token sea real (en la DB o verificando la firma del JWT)
  /* borrar dato */
}`}</CodeBlock>
        <CodeBlock title="Capa 2 en una página privada (Server Component)">{`import { usuarioActual } from "@/lib/sesion";

export default async function PanelPage() {
  const usuario = await usuarioActual();
  if (!usuario) redirect("/backend/ingresar");

  return <h1>¡Hola, {usuario.nombre}!</h1>;
}`}</CodeBlock>
      </div>

      {/* Radar */}
      <div>
        <p className="font-semibold">📡 Radar de la industria</p>
        <p className="mt-1 text-sm text-zinc-600">
          En producción rara vez se programa todo el sistema de usuarios desde cero. Hoy lo hicimos a mano para entender
          cómo funciona por dentro; en tu proyecto, mirá estas opciones:
        </p>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
          {[
            {
              nombre: "Clerk",
              tipo: "Servicio (plug & play)",
              texto: "Login con Google o email listo en 5 minutos, con la UI ya hecha. Ideal si querés lanzar HOY.",
            },
            {
              nombre: "Auth.js (NextAuth)",
              tipo: "Open source",
              texto: "Control total: los usuarios quedan en tu propia base de datos (PostgreSQL, MongoDB). El clásico de Next.js.",
            },
            {
              nombre: "Better Auth",
              tipo: "Open source",
              texto: "La alternativa moderna: también en tu propia base de datos, sin depender de un tercero.",
            },
          ].map((r) => (
            <div key={r.nombre} className="rounded-xl border border-zinc-200 bg-white p-4">
              <p className="font-bold">{r.nombre}</p>
              <p className="text-xs font-medium uppercase tracking-wide text-pink-600">{r.tipo}</p>
              <p className="mt-2 text-sm text-zinc-600">{r.texto}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
