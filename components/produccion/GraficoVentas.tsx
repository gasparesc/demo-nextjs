// components/produccion/GraficoVentas.tsx
//
// Sección 3 · El componente "pesado" que cargamos con next/dynamic (lo usa LazyDemo.tsx).
//
// En un proyecto real sería un gráfico con una librería grande (Recharts, Chart.js) o un mapa.
// Acá es un gráfico de barras hecho a mano, pero el truco es el mismo: este archivo va en su
// PROPIO .js, que el navegador descarga solo si alguien abre el gráfico.

"use client";

const ventas = [
  { mes: "Ene", total: 42 },
  { mes: "Feb", total: 55 },
  { mes: "Mar", total: 38 },
  { mes: "Abr", total: 71 },
  { mes: "May", total: 64 },
  { mes: "Jun", total: 90 },
];

export default function GraficoVentas() {
  const maximo = Math.max(...ventas.map((v) => v.total));

  return (
    <div className="rounded-lg bg-zinc-900 p-4 text-white">
      <p className="text-sm font-semibold">Ventas de Leonida Store · primer semestre (en millones)</p>
      <div className="mt-4 flex h-40 items-end gap-2 sm:gap-4">
        {ventas.map((v) => (
          <div key={v.mes} className="flex h-full flex-1 flex-col items-center gap-1">
            <span className="text-xs text-pink-200">{v.total}</span>
            {/* La barra crece desde abajo: su alto es un % del espacio disponible */}
            <div className="flex w-full flex-1 items-end">
              <div
                className="w-full rounded-t-md bg-linear-to-t from-pink-600 to-orange-400"
                style={{ height: `${(v.total / maximo) * 100}%` }}
              />
            </div>
            <span className="text-xs text-zinc-400">{v.mes}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
