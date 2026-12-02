// components/estado-global/ComparisonDemo.tsx
//
// Sección 8 · Comparativa final: ¿cuál elijo en mi proyecto?
//
// Una tabla para escanear en 5 segundos y algunos casos reales con la herramienta que elegiríamos.
// Es un Server Component: no tiene nada interactivo.

const filas: { criterio: string; context: string; zustand: string; redux: string }[] = [
  {
    criterio: "¿Hay que instalarlo?",
    context: "No, viene con React",
    zustand: "Sí, npm install zustand (~1 KB)",
    redux: "Sí, @reduxjs/toolkit + react-redux",
  },
  {
    criterio: "Curva de aprendizaje",
    context: "Baja",
    zustand: "Muy baja",
    redux: "Media / alta",
  },
  {
    criterio: "¿Necesita Provider?",
    context: "Sí",
    zustand: "No",
    redux: "Sí",
  },
  {
    criterio: "Re-renders",
    context: "Todos los que usan el contexto",
    zustand: "Solo los que usan el dato que cambió",
    redux: "Solo los que usan el dato que cambió",
  },
  {
    criterio: "Ideal para…",
    context: "Tema, idioma, usuario logueado, apps chicas",
    zustand: "El 90% de las apps modernas: carrito, filtros, UI compleja",
    redux: "Equipos grandes y proyectos corporativos complejos",
  },
];

const casos: { situacion: string; eleccion: string; porque: string; color: string }[] = [
  {
    situacion: "El texto de un buscador o si un modal está abierto",
    eleccion: "useState",
    porque: "Es estado local. Ninguna librería de estado global.",
    color: "bg-zinc-100 text-zinc-800",
  },
  {
    situacion: "El tema claro/oscuro de un blog personal",
    eleccion: "Context API",
    porque: "Cambia poco y no hay que instalar nada.",
    color: "bg-sky-100 text-sky-800",
  },
  {
    situacion: "El carrito y los filtros de una tienda nueva",
    eleccion: "Zustand",
    porque: "Cambia seguido, poco código y re-renders justos.",
    color: "bg-emerald-100 text-emerald-800",
  },
  {
    situacion: "Una app de un banco con 30 devs que ya usa Redux",
    eleccion: "Redux Toolkit",
    porque: "Estructura estricta, DevTools y todos lo conocen.",
    color: "bg-violet-100 text-violet-800",
  },
  {
    situacion: "La lista de productos que viene de una API",
    eleccion: "Server Component",
    porque: "Se pide con fetch en el servidor (clase 6). No es estado del navegador.",
    color: "bg-amber-100 text-amber-800",
  },
];

export default function ComparisonDemo() {
  return (
    <div className="flex flex-col gap-8">
      <div className="overflow-x-auto rounded-xl border border-zinc-200">
        <table className="w-full min-w-160 text-left text-sm">
          <thead>
            <tr className="bg-zinc-100 text-zinc-700">
              <th className="px-4 py-3 font-medium">Criterio</th>
              <th className="px-4 py-3 font-semibold text-sky-800">Context API · nativo</th>
              <th className="px-4 py-3 font-semibold text-emerald-800">Zustand · moderno</th>
              <th className="px-4 py-3 font-semibold text-violet-800">Redux Toolkit · enterprise</th>
            </tr>
          </thead>
          <tbody>
            {filas.map((fila) => (
              <tr key={fila.criterio} className="border-t border-zinc-100">
                <td className="px-4 py-3 font-medium">{fila.criterio}</td>
                <td className="bg-sky-50/50 px-4 py-3">{fila.context}</td>
                <td className="bg-emerald-50/50 px-4 py-3">{fila.zustand}</td>
                <td className="bg-violet-50/50 px-4 py-3">{fila.redux}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="rounded-xl bg-zinc-900 p-5 text-center text-lg font-semibold text-white">
        🎯 Criterio profesional: elegí la herramienta <span className="text-pink-300">más simple</span> que resuelva tu
        problema <span className="text-pink-300">de hoy</span>.
      </p>

      <div>
        <p className="font-semibold">Algunos casos reales</p>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {casos.map((caso) => (
            <div key={caso.situacion} className="flex flex-col gap-2 rounded-xl border border-zinc-200 p-4 text-sm">
              <p className="text-zinc-700">{caso.situacion}</p>
              <p>
                <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${caso.color}`}>→ {caso.eleccion}</span>
              </p>
              <p className="text-xs text-zinc-500">{caso.porque}</p>
            </div>
          ))}
        </div>
      </div>

      <p className="rounded-lg bg-pink-50 p-4 text-sm text-pink-900">
        💼 <strong>Para la entrevista:</strong> «¿Por qué usarías Zustand o Context en lugar de Redux?» → «Porque para
        el tamaño de este proyecto alcanzan con mucho menos código. Context para datos que cambian poco, como el tema;
        Zustand cuando el estado cambia seguido, porque cada componente se suscribe solo a lo que usa. Redux lo elegiría
        en un equipo grande que necesite una estructura estricta y sus DevTools».
      </p>
    </div>
  );
}
