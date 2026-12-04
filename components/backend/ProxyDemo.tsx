// components/backend/ProxyDemo.tsx
//
// Sección 6 · Protegiendo rutas: el proxy (antes middleware)
//
// Un simulador... que no simula nada: cuando tocás "Pedir /backend/panel", hacemos un fetch
// DE VERDAD a esa página y nos fijamos si el proxy (proxy.ts) nos dejó pasar o nos redirigió.
//   res.redirected === true  → el proxy respondió NextResponse.redirect(...) (flecha roja)
//   res.redirected === false → el proxy respondió NextResponse.next()        (flecha verde)
//
// Con los botones de sesión creás o borrás la cookie "sesion" sin salir del laboratorio.
// Y mirá la terminal de `npm run dev`: el proxy escribe ahí cada decisión.

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import CodeBlock from "@/components/estilos/CodeBlock";
import { cerrarSesionRapida, estadoSesion, iniciarSesionRapida } from "@/app/backend/actions";

type Sesion = Awaited<ReturnType<typeof estadoSesion>>;
type Viaje = { pedido: string; paso: boolean; destino: string };

export default function ProxyDemo() {
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const [viaje, setViaje] = useState<Viaje | null>(null);
  const [ocupado, setOcupado] = useState(false);

  // Al entrar, le preguntamos al servidor si hay sesión (la cookie es HttpOnly: JS no la ve)
  useEffect(() => {
    estadoSesion().then(setSesion);
  }, []);

  async function cambiarSesion(accion: () => Promise<Sesion>) {
    setOcupado(true);
    setSesion(await accion());
    setViaje(null);
    setOcupado(false);
  }

  async function pedir(ruta: string) {
    setOcupado(true);
    // fetch sigue las redirecciones solo; al final nos dice si hubo una y a dónde terminó
    const res = await fetch(ruta, { cache: "no-store" });
    const final = new URL(res.url);
    setViaje({ pedido: ruta, paso: !res.redirected, destino: final.pathname + final.search });
    setOcupado(false);
  }

  const verde = viaje?.paso;
  const rojo = viaje && !viaje.paso;

  return (
    <div className="flex flex-col gap-6">
      {/* Estado de la sesión */}
      <div className="flex flex-col gap-3 rounded-xl bg-zinc-100 p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm">
          {sesion === null ? (
            "Preguntándole al servidor…"
          ) : sesion.usuario ? (
            <>
              🍪 Tenés la cookie <code>sesion</code> · sesión de <strong>{sesion.usuario.nombre}</strong>
            </>
          ) : sesion.tieneCookie ? (
            <>
              🍪 Tenés una cookie <code>sesion</code>, pero el servidor <strong>no la reconoce</strong>
            </>
          ) : (
            <>
              🚫 No tenés la cookie <code>sesion</code>
            </>
          )}
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => cambiarSesion(iniciarSesionRapida)}
            disabled={ocupado}
            className="rounded-lg bg-emerald-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:bg-zinc-400"
          >
            Iniciar sesión (rápido)
          </button>
          <button
            onClick={() => cambiarSesion(cerrarSesionRapida)}
            disabled={ocupado}
            className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm font-semibold hover:bg-zinc-50 disabled:text-zinc-400"
          >
            Cerrar sesión
          </button>
        </div>
      </div>

      {/* El diagrama de flujo */}
      <div className="rounded-xl border border-zinc-200 p-4 sm:p-5">
        <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1.3fr)]">
          <Paso activo={!!viaje} color="border-zinc-900">
            <span className="text-2xl">👤</span>
            <span className="font-semibold">1) Pedís</span>
            <code className="text-xs">{viaje?.pedido ?? "/backend/panel"}</code>
          </Paso>
          <Flecha />
          <Paso activo={!!viaje} color="border-amber-400">
            <span className="text-2xl">🛂</span>
            <span className="font-semibold">2) proxy.ts</span>
            <span className="text-xs text-zinc-500">¿tiene la cookie?</span>
          </Paso>
          <Flecha />
          <div className="flex flex-col gap-2">
            <div
              className={`rounded-lg border-2 p-2 text-sm transition ${
                verde ? "border-emerald-500 bg-emerald-50 font-semibold" : "border-zinc-200 text-zinc-400"
              }`}
            >
              ✅ Tiene cookie → <code>NextResponse.next()</code>
            </div>
            <div
              className={`rounded-lg border-2 p-2 text-sm transition ${
                rojo ? "border-red-500 bg-red-50 font-semibold" : "border-zinc-200 text-zinc-400"
              }`}
            >
              🚫 Sin cookie → <code>NextResponse.redirect()</code>
            </div>
          </div>
        </div>

        {viaje && (
          <p className={`mt-4 break-words rounded-lg p-3 text-sm ${viaje.paso ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-900"}`}>
            {viaje.paso ? (
              <>
                El proxy te dejó pasar: llegaste a <code>{viaje.destino}</code>.
              </>
            ) : (
              <>
                El proxy te redirigió: pediste <code>{viaje.pedido}</code> y terminaste en <code>{viaje.destino}</code>.
              </>
            )}
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={() => pedir("/backend/panel")}
            disabled={ocupado}
            className="rounded-lg bg-pink-600 px-3 py-2 font-mono text-xs font-semibold text-white hover:bg-pink-700 active:scale-95 disabled:bg-zinc-400"
          >
            ▶ Pedir /backend/panel
          </button>
          <button
            onClick={() => pedir("/backend/ingresar")}
            disabled={ocupado}
            className="rounded-lg bg-zinc-900 px-3 py-2 font-mono text-xs font-semibold text-white hover:bg-zinc-700 active:scale-95 disabled:bg-zinc-400"
          >
            ▶ Pedir /backend/ingresar
          </button>
          <Link href="/backend/panel" className="rounded-lg border border-pink-600 px-3 py-2 text-xs font-semibold text-pink-700 hover:bg-pink-50">
            Ir de verdad a /backend/panel →
          </Link>
        </div>
        <p className="mt-2 text-xs text-zinc-500">
          Probá las 4 combinaciones: con y sin sesión, pidiendo el panel y el login. Y mirá la terminal de{" "}
          <code>npm run dev</code>.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <CodeBlock title="proxy.ts (en la raíz, al lado de app/)">{`import { NextResponse, type NextRequest } from "next/server";

export function proxy(req: NextRequest) {
  const token = req.cookies.get("sesion");

  if (!token) {
    // Sin pasaporte → a la entrada
    return NextResponse.redirect(new URL("/backend/ingresar", req.url));
  }
  return NextResponse.next(); // ✅ pasá
}

export const config = { matcher: ["/backend/panel/:path*"] };`}</CodeBlock>
        <div className="flex min-w-0 flex-col gap-4">
          <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-950">
            <p className="font-bold">📛 ¿middleware.ts o proxy.ts?</p>
            <p className="mt-1">
              Es lo mismo. Hasta Next.js 15 se llamaba <code>middleware.ts</code> (con{" "}
              <code>export function middleware</code>). Desde Next.js 16 se llama <code>proxy.ts</code> (con{" "}
              <code>export function proxy</code>). Fijate qué versión tenés en el <code>package.json</code> antes de buscar
              en la documentación: este proyecto usa la 16.
            </p>
          </div>
          <CodeBlock title="Otros casos útiles">{`// Ya tiene sesión y entra al login → al panel
if (pathname === "/login" && token) {
  return NextResponse.redirect(new URL("/dashboard", req.url));
}

// Según el idioma del navegador → /es o /en
const idioma = req.headers.get("accept-language");
if (idioma?.startsWith("en")) {
  return NextResponse.redirect(new URL("/en", req.url));
}`}</CodeBlock>
        </div>
      </div>

      <p className="rounded-xl bg-sky-50 p-4 text-sm text-sky-950">
        ✈️ El proxy es el <strong>control de seguridad del aeropuerto</strong>: revisa tu pasaporte (la cookie) ANTES de
        dejarte entrar a la sala de embarque (<code>/backend/panel</code>). Si no lo tenés, ni siquiera te deja ver la puerta
        y te manda de vuelta a la entrada (<code>/backend/ingresar</code>).
      </p>
    </div>
  );
}

function Paso({ activo, color, children }: { activo: boolean; color: string; children: React.ReactNode }) {
  return (
    <div
      className={`flex flex-col items-center gap-1 rounded-xl border-2 p-3 text-center text-sm transition ${
        activo ? `${color} bg-white` : "border-zinc-200 bg-zinc-50"
      }`}
    >
      {children}
    </div>
  );
}

function Flecha() {
  return (
    <span className="text-center text-xl text-zinc-400" aria-hidden>
      <span className="hidden md:inline">→</span>
      <span className="md:hidden">↓</span>
    </span>
  );
}
