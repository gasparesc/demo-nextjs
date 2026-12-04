// app/backend/panel/ventas/[anio]/page.tsx  →  URL: /backend/panel/ventas/2026   (🔐 ZONA PRIVADA)
//
// Clase 9 · Una página anidada del panel. No hizo falta agregarla al matcher del proxy:
// "/backend/panel/:path*" ya cubre la carpeta y TODAS sus subrutas.
//
// Igual que el panel, vuelve a validar la sesión (capa 2). Cada página privada lo hace:
// no lo dejamos en un layout porque los layouts no se vuelven a ejecutar al navegar entre páginas.

import Link from "next/link";
import { redirect } from "next/navigation";
import { formatPrice } from "@/lib/products";
import { usuarioActual } from "@/lib/sesion";

export default async function VentasPage({ params }: { params: Promise<{ anio: string }> }) {
  const usuario = await usuarioActual();
  if (!usuario) redirect("/backend/ingresar?motivo=sesion-invalida");

  const { anio } = await params;
  const meses = ["Ene", "Feb", "Mar", "Abr", "May", "Jun"];
  // Números inventados (pero siempre los mismos para cada año)
  const ventas = meses.map((mes, i) => ({ mes, total: ((Number(anio) * (i + 3)) % 97) * 41000 + 250000 }));
  const maximo = Math.max(...ventas.map((v) => v.total));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-wide text-pink-600">🔐 /backend/panel/ventas/{anio}</p>
        <h1 className="mt-1 text-2xl font-bold">Ventas del {anio}</h1>
        <p className="mt-1 text-zinc-600">
          Solo {usuario.nombre} puede ver esto. Borrá la cookie y recargá: el proxy también protege esta subruta.
        </p>
      </div>

      <ul className="flex flex-col gap-2 rounded-xl border border-zinc-200 bg-white p-5">
        {ventas.map((v) => (
          <li key={v.mes} className="grid grid-cols-[3rem_minmax(0,1fr)_auto] items-center gap-3 text-sm">
            <span className="font-medium text-zinc-500">{v.mes}</span>
            <span className="block h-3 rounded-full bg-pink-500"style={{ width: `${(v.total / maximo) * 100}%` }} />
            <span className="font-mono text-xs">{formatPrice(v.total)}</span>
          </li>
        ))}
      </ul>

      <Link href="/backend/panel" className="text-sm font-medium text-pink-700 hover:underline">
        ← Volver al panel
      </Link>
    </div>
  );
}
