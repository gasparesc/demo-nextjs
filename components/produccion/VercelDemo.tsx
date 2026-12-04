// components/produccion/VercelDemo.tsx
//
// Sección 5 · Deploy a producción en Vercel + GitHub (CI/CD).
//
// Arriba, "¿Dónde está corriendo esta página?": Vercel crea SOLO algunas variables de entorno
// (VERCEL_ENV, VERCEL_URL, VERCEL_GIT_COMMIT_REF...). Si existen, estamos en Vercel. Si no, en tu compu.
// Cuando deployes este proyecto, abrí /produccion#seccion-5 en el celular: el cartel cambia solo.
//
// Es un Server Component: esas variables no tienen NEXT_PUBLIC_, así que solo las ve el servidor.

import CodeBlock from "@/components/estilos/CodeBlock";
import PipelineDeploy from "./PipelineDeploy";

export default function VercelDemo() {
  const entorno = process.env.VERCEL_ENV; // "production", "preview" o undefined (tu compu)
  const url = process.env.VERCEL_URL;
  const rama = process.env.VERCEL_GIT_COMMIT_REF;
  const commit = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7);

  return (
    <div className="flex flex-col gap-8">
      {/* ¿Dónde estoy? */}
      <div className={`rounded-xl border-2 p-4 ${entorno ? "border-emerald-300 bg-emerald-50" : "border-zinc-200 bg-zinc-50"}`}>
        <p className="text-xs font-bold uppercase tracking-wide text-zinc-500">¿Dónde está corriendo esta página?</p>
        {entorno ? (
          <div className="mt-2 flex flex-col gap-1 text-sm">
            <p className="text-lg font-bold">▲ En Vercel · {entorno === "production" ? "producción" : "preview"}</p>
            <p className="font-mono text-xs">
              VERCEL_ENV=&quot;{entorno}&quot; · rama <strong>{rama}</strong> · commit <strong>{commit}</strong>
            </p>
            <p className="font-mono text-xs break-all">VERCEL_URL=&quot;{url}&quot;</p>
          </div>
        ) : (
          <div className="mt-2 text-sm">
            <p className="text-lg font-bold">💻 En tu compu</p>
            <p className="mt-1 text-zinc-600">
              <code>process.env.VERCEL_ENV</code> es <code>undefined</code>: esa variable la crea Vercel solo. Cuando
              deployes, abrí esta misma sección desde la URL de Vercel y vas a ver la rama y el commit.
            </p>
          </div>
        )}
      </div>

      <PipelineDeploy />

      {/* Variables en Vercel + Preview URLs */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-3 rounded-xl border-2 border-zinc-200 p-4">
          <p className="font-semibold">🔑 Las variables de entorno, en Vercel</p>
          <p className="text-sm text-zinc-600">
            Tu <code>.env.local</code> no viaja a GitHub, así que Vercel no lo conoce. Las cargás a mano en{" "}
            <strong>Settings → Environment Variables</strong> (podés pegar el contenido del archivo entero).
          </p>
          {/* Una imitación del formulario de Vercel */}
          <div className="overflow-hidden rounded-lg border border-zinc-300 font-mono text-xs">
            <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] bg-zinc-100 px-3 py-1.5 font-sans font-semibold text-zinc-500">
              <span>Key</span>
              <span>Value</span>
            </div>
            {[
              ["TIENDA_CLAVE_SECRETA", "••••••••••••"],
              ["NEXT_PUBLIC_TIENDA_NOMBRE", "Leonida Store"],
              ["NEXT_PUBLIC_API_URL", "https://tu-proyecto.vercel.app/api"],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-2 border-t border-zinc-200 px-3 py-1.5">
                <span className="break-all">{k}</span>
                <span className="break-all text-zinc-500">{v}</span>
              </div>
            ))}
          </div>
          <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-950">
            ⚠️ ¿Agregaste o cambiaste una variable <strong>después</strong> de deployar? Hacé <strong>Redeploy</strong>{" "}
            (Deployments → ⋯ → Redeploy). Las <code>NEXT_PUBLIC_</code> se escriben adentro del JavaScript{" "}
            <strong>durante el build</strong>: sin un build nuevo, siguen con el valor viejo.
          </p>
        </div>

        <div className="flex flex-col gap-3 rounded-xl border-2 border-zinc-200 p-4">
          <p className="font-semibold">🌿 Preview URLs: una URL por rama</p>
          <p className="text-sm text-zinc-600">
            Cada rama o Pull Request que subís a GitHub tiene su propia URL temporal. Ideal para mostrarle un avance al
            cliente o que el equipo lo pruebe antes de mergear.
          </p>
          <div className="flex flex-col gap-2 text-sm">
            <Rama rama="main" url="mi-tienda.vercel.app" produccion />
            <Rama rama="feature/carrito" url="mi-tienda-git-feature-carrito.vercel.app" />
            <Rama rama="fix/login" url="mi-tienda-git-fix-login.vercel.app" />
          </div>
          <p className="text-xs text-zinc-500">
            ¿Sin Vercel? También existen Netlify, Railway, Render o un servidor propio con Docker (
            <code>output: &quot;standalone&quot;</code> en next.config.ts).
          </p>
        </div>
      </div>

      <CodeBlock title="Terminal · antes de importar el repo en vercel.com">{`npm run build                 # 1) ¿pasa en mi compu?
git status                    # 2) ¿.env.local NO aparece? (está en el .gitignore)
git add .
git commit -m "Listo para producción"
git push                      # 3) Vercel se entera solo y deploya`}</CodeBlock>

      <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-950">
        🖨️ CI/CD en Vercel es tener una <strong>imprenta automática</strong> conectada a tu documento: cada vez que
        guardás la versión final (<code>git push</code> a main), en un minuto ya está impresa y repartida en todos los
        kioscos del mundo.
      </p>
    </div>
  );
}

function Rama({ rama, url, produccion = false }: { rama: string; url: string; produccion?: boolean }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg bg-zinc-50 p-2 sm:flex-row sm:items-center sm:gap-2">
      <span className="shrink-0 font-mono text-xs">🌿 {rama}</span>
      <span className="hidden text-zinc-400 sm:inline">➔</span>
      <span className="min-w-0 font-mono text-xs break-all text-sky-700">{url}</span>
      <span
        className={`self-start whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-bold sm:ml-auto sm:self-auto ${
          produccion ? "bg-emerald-600 text-white" : "bg-zinc-200 text-zinc-700"
        }`}
      >
        {produccion ? "Producción" : "Preview"}
      </span>
    </div>
  );
}
