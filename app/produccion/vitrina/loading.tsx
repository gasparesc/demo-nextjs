// app/produccion/vitrina/loading.tsx
//
// ✅ PRÁCTICA TERMINADA (clase 10) · PASO 3.
// Mientras page.tsx espera los datos, Next.js muestra ESTO al instante. Es un "esqueleto"
// (skeleton): cajas grises con la forma de lo que va a aparecer, que laten con animate-pulse.

export default function VitrinaLoading() {
  return (
    <div className="flex flex-col gap-8" aria-label="Cargando la vitrina">
      <div className="h-44 animate-pulse rounded-2xl bg-zinc-200" />
      <div>
        <div className="h-6 w-32 animate-pulse rounded bg-zinc-200" />
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-60 animate-pulse rounded-xl bg-zinc-200" />
          ))}
        </div>
      </div>
      <p className="text-center text-sm text-zinc-500">⏳ Estamos preparando la vitrina…</p>
    </div>
  );
}
