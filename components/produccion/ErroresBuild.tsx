// components/produccion/ErroresBuild.tsx
//
// Sección 4 · Los 3 errores que más rompen el build, en pestañas.
// Los mensajes del build son REALES: los sacamos de correr `npm run build` en este proyecto con
// cada error metido a propósito (Next.js 16.4).

"use client";

import { useState } from "react";
import CodeBlock from "@/components/estilos/CodeBlock";

const errores = [
  {
    titulo: "1 · Un error de TypeScript",
    codigo: `function Etiqueta({ texto, color }: { texto: string; color: string }) {
  return <span className={color}>{texto}</span>;
}

// ...y en la página:
<Etiqueta texto="Oferta" />   // ← falta la prop "color"`,
    enDev: "✅ La página se ve perfecta. npm run dev no revisa los tipos: solo los borra y sigue. (VS Code sí te lo subraya en rojo.)",
    enBuild: `  Running TypeScript ...
app/vitrina/page.tsx(5,11): error TS2741: Property 'color' is missing
in type '{ texto: string; }' but required in type '{ texto: string; color: string; }'.
Failed to type check.`,
    arreglo: "Pasale la prop que falta (<Etiqueta texto=\"Oferta\" color=\"bg-pink-600\" />) o hacela opcional (color?: string).",
  },
  {
    titulo: "2 · useState sin \"use client\"",
    codigo: `// app/contador/page.tsx  (sin "use client")
import { useState } from "react";

export default function Page() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>{n}</button>;
}`,
    enDev: "😶 Si nunca abriste /contador en el navegador, no te enterás: dev compila solo las páginas que visitás. (Si la abrís, te tira el mismo error.)",
    enBuild: `Error: Turbopack build failed with 1 error:
./app/contador/page.tsx:1:10
Error: You're importing a module that depends on \`useState\` into a React
Server Component module. This API is only available in Client Components.
To fix, mark the file (or its parent) with the \`"use client"\` directive.`,
    arreglo: "Agregá \"use client\" en la primera línea, o mejor: sacá el botón a un componente chiquito con \"use client\" y dejá la página como Server Component.",
  },
  {
    titulo: "3 · Una variable de entorno que falta",
    codigo: `// app/productos/page.tsx  (Server Component)
export default async function Page() {
  const res = await fetch(\`\${process.env.API_URL}/productos\`);
  const data = await res.json();
  return <Lista items={data} />;
}`,
    enDev: "✅ Anda, porque en tu compu existe .env.local con API_URL. En Vercel no existe (.env.local no se sube) si no la cargaste en Settings → Environment Variables.",
    enBuild: `Error occurred prerendering page "/productos".
TypeError: Failed to parse URL from undefined/productos
    code: 'ERR_INVALID_URL',
    input: 'undefined/productos'
Export encountered an error on /productos/page: /productos, exiting the build.`,
    arreglo: "Cargá la variable en Vercel (Settings → Environment Variables) y hacé Redeploy. Fijate el undefined en el mensaje: es la pista de que falta una variable.",
  },
];

export default function ErroresBuild() {
  const [activo, setActivo] = useState(0);
  const e = errores[activo];

  return (
    <div className="rounded-xl border-2 border-zinc-200">
      <div className="flex flex-wrap gap-1 border-b border-zinc-200 p-2">
        {errores.map((err, i) => (
          <button
            key={err.titulo}
            onClick={() => setActivo(i)}
            className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${
              i === activo ? "bg-zinc-900 text-white" : "text-zinc-600 hover:bg-zinc-100"
            }`}
          >
            {err.titulo}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-2">
        <CodeBlock title="El código">{e.codigo}</CodeBlock>
        <div className="flex min-w-0 flex-col gap-3">
          <div className="rounded-lg bg-sky-50 p-3 text-sm text-sky-950">
            <p className="font-mono text-xs font-bold">npm run dev</p>
            <p className="mt-1">{e.enDev}</p>
          </div>
          <div className="rounded-lg bg-zinc-900 p-3">
            <p className="font-mono text-xs font-bold text-zinc-400">npm run build</p>
            <pre className="mt-1 overflow-x-auto font-mono text-xs leading-relaxed whitespace-pre-wrap text-red-300">{e.enBuild}</pre>
          </div>
          <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-950">
            🔧 <strong>Cómo se arregla:</strong> {e.arreglo}
          </p>
        </div>
      </div>
    </div>
  );
}
