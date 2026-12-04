// components/produccion/EnvDemo.tsx
//
// Sección 1 · Variables de entorno: adiós a los secretos en el código.
//
// Este archivo es un SERVER COMPONENT: corre en el servidor, así que puede leer TODAS las variables
// de .env.local, tengan o no el prefijo NEXT_PUBLIC_. Abajo, <EnvNavegador> (Client Component)
// intenta leer las mismas dos desde el navegador… y solo consigue una.

import CodeBlock from "@/components/estilos/CodeBlock";
import EnvNavegador from "./EnvNavegador";

// Mostramos solo el principio del secreto, como hacen Vercel o GitHub
function tapar(valor: string) {
  return valor.length <= 3 ? "•••" : `${valor.slice(0, 3)}${"•".repeat(Math.min(valor.length - 3, 12))}`;
}

export default function EnvDemo() {
  // 🖥️ Esto corre en el SERVIDOR
  const secreta = process.env.TIENDA_CLAVE_SECRETA;
  const publica = process.env.NEXT_PUBLIC_TIENDA_NOMBRE;
  const configurado = Boolean(secreta || publica);

  return (
    <div className="flex flex-col gap-6">
      {/* Si todavía no hay .env.local, primero eso */}
      {!configurado && (
        <div className="rounded-xl border-2 border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          <p className="font-bold">⚠️ Todavía no hay variables cargadas: falta el archivo .env.local</p>
          <p className="mt-1">
            En la raíz del proyecto hay un <code>.env.example</code> con los nombres. Copialo como <code>.env.local</code>,
            completá los valores y volvé a esta página (si no cambia nada, reiniciá <code>npm run dev</code>):
          </p>
          <div className="mt-3">
            <CodeBlock title="Terminal (en la carpeta del proyecto)">{`cp .env.example .env.local
# y adentro de .env.local, por ejemplo:
TIENDA_CLAVE_SECRETA=vicecity_super_secreta_123
NEXT_PUBLIC_TIENDA_NOMBRE=Leonida Store`}</CodeBlock>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* El archivo .env.local, con cada variable marcada según dónde existe */}
        <div className="rounded-xl bg-zinc-900 p-4 font-mono text-xs text-zinc-100">
          <p className="mb-3 border-b border-zinc-700 pb-2 text-zinc-400">.env.local · 🚫 no se sube a GitHub</p>
          <p className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-red-500/20 px-1.5 py-0.5 text-red-300">🔒 solo servidor</span>
            <span>
              <span className="text-yellow-200">TIENDA_CLAVE_SECRETA</span>=
              <span className="text-emerald-300">{secreta ? tapar(secreta) : "(vacía)"}</span>
            </span>
          </p>
          <p className="mt-3 flex flex-wrap items-center gap-2">
            <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-sky-300">🌐 navegador</span>
            <span>
              <span className="text-yellow-200">NEXT_PUBLIC_TIENDA_NOMBRE</span>=
              <span className="text-emerald-300">{publica || "(vacía)"}</span>
            </span>
          </p>
        </div>

        {/* Lo que leyó el servidor */}
        <div className="rounded-xl border-2 border-zinc-200 p-4">
          <p className="text-sm font-bold">🖥️ Leído en el SERVIDOR (este Server Component)</p>
          <ul className="mt-3 flex flex-col gap-2 font-mono text-xs">
            <li className="rounded-md bg-zinc-50 p-2">
              process.env.TIENDA_CLAVE_SECRETA →{" "}
              <strong className={secreta ? "text-emerald-700" : "text-zinc-400"}>
                {secreta ? `"${tapar(secreta)}" ✅` : "undefined"}
              </strong>
            </li>
            <li className="rounded-md bg-zinc-50 p-2">
              process.env.NEXT_PUBLIC_TIENDA_NOMBRE →{" "}
              <strong className={publica ? "text-emerald-700" : "text-zinc-400"}>
                {publica ? `"${publica}" ✅` : "undefined"}
              </strong>
            </li>
          </ul>
          <p className="mt-3 text-xs text-zinc-500">El servidor ve las dos. (Tapamos el secreto para que no quede en pantalla.)</p>
        </div>
      </div>

      <EnvNavegador configurado={configurado} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <CodeBlock title="lib/api.ts · la URL ya no está escrita a mano">{`export const api = axios.create({
  // En tu compu: http://localhost:3000/api
  // En Vercel:   https://tu-proyecto.vercel.app/api
  baseURL: process.env.NEXT_PUBLIC_API_URL,
});`}</CodeBlock>
        <CodeBlock title=".env.example · este SÍ se sube (solo los nombres)">{`DATABASE_URL=
JWT_SECRET=
NEXT_PUBLIC_API_URL=`}</CodeBlock>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-950">
          🚨 <strong>Error típico:</strong> <code>NEXT_PUBLIC_STRIPE_SECRET_KEY</code>. Con el prefijo, tu clave privada
          queda copiada en el JavaScript público y cualquiera la lee con F12. Si es secreta, <strong>sin</strong>{" "}
          <code>NEXT_PUBLIC_</code>.
        </p>
        <p className="rounded-lg bg-zinc-100 p-3 text-sm text-zinc-700">
          🤖 Si subís una API key a un repo público de GitHub, hay <strong>bots que la encuentran en menos de un
          minuto</strong>. Fijate en el <code>.gitignore</code> de este proyecto: <code>.env*</code> está ignorado y solo
          se salva <code>.env.example</code>.
        </p>
      </div>

      <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-950">
        🔑 Las variables de entorno son como las <strong>llaves de tu casa</strong>: no las dejás pegadas en el plano
        (GitHub). Las guardás en un <strong>llavero privado</strong> (<code>.env.local</code>) que solo tiene quien vive
        ahí: tu compu o Vercel.
      </p>
    </div>
  );
}
