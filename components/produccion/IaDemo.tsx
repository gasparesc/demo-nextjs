// components/produccion/IaDemo.tsx
//
// Sección 7 · Programar con IA: leer y entender antes de copiar.
//
// Un ejercicio de CODE REVIEW: le pedimos a una IA "un login con Axios en Next.js" y nos devolvió
// el código de abajo. Funciona… en tu compu. Pero tiene 5 problemas que con lo que aprendiste en
// estas 10 clases ya podés detectar. Tocá cada línea que te parezca sospechosa.

"use client";

import { useState } from "react";

type Linea = { codigo: string; problema?: string; ok?: string };

const lineas: Linea[] = [
  { codigo: '"use client";', ok: "Está bien: el formulario usa onSubmit y estado, así que necesita ser Client Component." },
  {
    codigo: 'import { useRouter } from "next/router";',
    problema:
      "Sintaxis VIEJA: next/router es del Pages Router. En el App Router (lo que usamos todo el curso) es next/navigation. La IA mezcló versiones.",
  },
  { codigo: 'import axios from "axios";', ok: "Está bien: Axios, como en la clase 9." },
  { codigo: "" },
  { codigo: "const api = axios.create({" },
  {
    codigo: '  baseURL: "http://localhost:4000/api",',
    problema: "URL escrita a mano: en producción no existe localhost. Va en una variable de entorno: process.env.NEXT_PUBLIC_API_URL (sección 1).",
  },
  {
    codigo: '  headers: { "x-api-key": process.env.NEXT_PUBLIC_STRIPE_SECRET_KEY },',
    problema: "¡Una clave SECRETA con NEXT_PUBLIC_! Queda copiada en el JavaScript público: cualquiera la lee con F12. Lo secreto solo se usa en el servidor.",
  },
  { codigo: "});" },
  { codigo: "" },
  { codigo: "export default function LoginPage() {" },
  { codigo: "  const router = useRouter();" },
  { codigo: "" },
  { codigo: "  async function ingresar(email: string, password: string) {" },
  { codigo: '    const { data } = await api.post("/login", { email, password });', ok: "Está bien: Axios ya te da el JSON en data y manda el objeto sin JSON.stringify." },
  {
    codigo: '    localStorage.setItem("token", data.token);',
    problema: "El token en localStorage: cualquier script malicioso (XSS) lo puede leer, y el servidor no lo ve. Para la sesión: cookie HttpOnly (clase 9).",
  },
  { codigo: '    router.push("/admin");' },
  { codigo: "  }" },
  { codigo: "  // ..." },
  { codigo: "}" },
  { codigo: "" },
  { codigo: "// app/admin/page.tsx" },
  {
    codigo: 'if (!localStorage.getItem("token")) router.push("/login");',
    problema:
      "Protección SOLO en el navegador: se saltea desactivando JavaScript o pegándole directo a la API. Se protege en el servidor: proxy + validar en cada endpoint (regla de oro, clase 9).",
  },
];

const totalProblemas = lineas.filter((l) => l.problema).length;

export default function IaDemo() {
  const [tocadas, setTocadas] = useState<Set<number>>(new Set());
  const [ultima, setUltima] = useState<number | null>(null);

  function tocar(i: number) {
    setTocadas((t) => new Set(t).add(i));
    setUltima(i);
  }

  const encontrados = [...tocadas].filter((i) => lineas[i].problema).length;
  const linea = ultima !== null ? lineas[ultima] : null;

  return (
    <div className="flex flex-col gap-8">
      {/* La regla de oro con la IA */}
      <ol className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {[
          ["1", "🗣️ Pedir con contexto", "«Uso Next.js 16 con App Router y TypeScript…». Si no le decís la versión, te puede responder con código de hace 3 años."],
          ["2", "🔎 LEER y entender cada línea", "Si no sabés qué hace una línea, preguntale «¿por qué hiciste esto así?» antes de pegarla."],
          ["3", "🧪 Probar y adaptar", "A tu proyecto, tus nombres y tus reglas. Y npm run build antes de subir."],
        ].map(([n, titulo, texto]) => (
          <li key={n} className="rounded-xl border-2 border-emerald-300 bg-emerald-50 p-4">
            <p className="font-bold">
              {n}. {titulo}
            </p>
            <p className="mt-1 text-sm text-zinc-700">{texto}</p>
          </li>
        ))}
      </ol>
      <p className="-mt-5 self-center rounded-full bg-red-50 px-3 py-1 text-sm font-bold text-red-700">
        🚫 <span className="line-through decoration-2">Copy &amp; paste ciego</span>
      </p>

      {/* El code review */}
      <div className="rounded-xl border-2 border-zinc-200 p-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-semibold">🕵️ Code review: le pedimos a la IA «un login con Axios en Next.js»</p>
          <p className={`text-sm font-bold ${encontrados === totalProblemas ? "text-emerald-700" : "text-zinc-600"}`}>
            Problemas encontrados: {encontrados} de {totalProblemas}
          </p>
        </div>
        <p className="mt-1 text-sm text-zinc-600">Anda en tu compu. Pero tiene 5 problemas. Tocá las líneas sospechosas.</p>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div className="overflow-x-auto rounded-lg bg-zinc-900 py-2 font-mono text-xs">
            {lineas.map((l, i) => {
              const tocada = tocadas.has(i);
              const estilo = !tocada
                ? "text-zinc-100 hover:bg-white/10"
                : l.problema
                  ? "bg-red-500/25 text-red-200"
                  : "bg-emerald-500/15 text-emerald-200";
              return (
                <button
                  key={i}
                  onClick={() => tocar(i)}
                  disabled={!l.codigo}
                  className={`flex w-full gap-3 px-3 py-0.5 text-left whitespace-pre ${estilo} ${ultima === i ? "ring-1 ring-pink-400" : ""}`}
                >
                  <span className="w-5 shrink-0 text-right text-zinc-500 select-none">{i + 1}</span>
                  <span>{l.codigo || " "}</span>
                  {tocada && l.problema && <span className="ml-auto pl-2">⚠️</span>}
                </button>
              );
            })}
          </div>

          <div className="min-w-0">
            {!linea && <p className="text-sm text-zinc-500">👈 Tocá una línea del código.</p>}
            {linea?.problema && (
              <div className="rounded-lg border-2 border-red-300 bg-red-50 p-3 text-sm text-red-950">
                <p className="font-bold">⚠️ Problema</p>
                <p className="mt-1">{linea.problema}</p>
              </div>
            )}
            {linea && !linea.problema && (
              <div className="rounded-lg border-2 border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-950">
                <p className="font-bold">👌 Sin problema</p>
                <p className="mt-1">{linea.ok ?? "Esta línea está bien."}</p>
              </div>
            )}
            {encontrados === totalProblemas && (
              <p className="mt-3 rounded-lg bg-pink-50 p-3 text-sm text-pink-950">
                🎉 ¡Los 5! Fijate que cada uno es un tema del curso: App Router (clase 4), CORS y cookies (clase 9),
                variables de entorno (hoy). Eso es lo que te da el ojo para auditar lo que escribe la IA.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Buenos hábitos */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-lg bg-zinc-100 p-3 text-sm text-zinc-700">
          <p className="font-semibold">✅ Antes de aceptar código de la IA, preguntate:</p>
          <ul className="mt-1 flex flex-col gap-0.5">
            <li>• ¿Usa <code>&quot;use client&quot;</code> solo donde hace falta?</li>
            <li>• ¿Valida en el servidor?</li>
            <li>• ¿No expone nada secreto con <code>NEXT_PUBLIC_</code>?</li>
            <li>• ¿Es del App Router (<code>next/navigation</code>)?</li>
          </ul>
        </div>
        <div className="rounded-lg bg-zinc-100 p-3 text-sm text-zinc-700">
          <p className="font-semibold">💬 Un buen prompt para aprender:</p>
          <p className="mt-1 italic">
            «Explicame paso a paso por qué falla este build de TypeScript y qué cambia tu solución, sin darme solo el
            código pegado.»
          </p>
        </div>
      </div>

      <p className="rounded-xl border-2 border-pink-300 bg-pink-50 p-4 text-sm text-pink-950">
        💼 <strong>Para el portfolio:</strong> un solo proyecto real deployado en Vercel donde puedas explicar cada línea
        vale más que 10 proyectos copiados que no sabés defender. En una entrevista o en un code review, el problema no es
        usar IA (casi todos la usamos): es no poder explicar qué hace tu código.
      </p>

      {/* Próximos temas */}
      <div className="rounded-xl bg-zinc-900 p-4 text-white">
        <p className="text-sm font-bold">🧭 Para seguir explorando después del curso</p>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {[
            ["Prisma / Drizzle", "ORMs: hablar con la base de datos con TypeScript"],
            ["TanStack Query", "Caché y estados de carga para pedidos del cliente"],
            ["Vitest / Playwright", "Testing: que no se rompa lo que ya andaba"],
          ].map(([titulo, texto]) => (
            <div key={titulo} className="rounded-lg bg-white/10 p-3">
              <p className="font-semibold text-pink-200">{titulo}</p>
              <p className="text-xs text-zinc-300">{texto}</p>
            </div>
          ))}
        </div>
      </div>

      <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-950">
        ✈️ La IA es como el <strong>piloto automático</strong> de un avión: te acelera muchísimo. Pero si no sabés leer
        los instrumentos ni revisar el resultado, no te das cuenta cuando te está llevando derecho contra una montaña.
      </p>
    </div>
  );
}
