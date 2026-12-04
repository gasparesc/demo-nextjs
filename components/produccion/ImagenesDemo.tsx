// components/produccion/ImagenesDemo.tsx
//
// Sección 2 · Imágenes y fuentes: lo que faltaba para producción (1/2).
//
//   1) La MISMA foto con <img> común y con <Image /> de Next.js: medimos de verdad cuánto pesa
//      cada una y en qué formato llegó.
//   2) El "salto" del diseño (Layout Shift): una foto que carga tarde empuja el texto de abajo.
//   3) Las fuentes: ¿desde dónde se descargan?
//
// Es un Client Component porque mide cosas en el navegador (performance, fetch, onLoad).

"use client";

/* eslint-disable @next/next/no-img-element -- acá usamos <img> A PROPÓSITO, para compararlo con <Image /> */

import Image from "next/image";
import { useRef, useState } from "react";
import hero from "@/public/gta/hero-gta6.jpg"; // importar la imagen le da a Next su ancho y alto
import CodeBlock from "@/components/estilos/CodeBlock";

type Medida = { kb: number; tipo: string; ancho: number; alto: number; url: string };

// Volvemos a pedir la imagen que mostró el navegador para ver su peso y su formato reales.
// El header Accept le dice al servidor qué formatos entiende el navegador (Chrome manda uno parecido).
async function medir(img: HTMLImageElement): Promise<Medida> {
  const url = img.currentSrc || img.src;
  const res = await fetch(url, { headers: { Accept: "image/avif,image/webp,image/*,*/*" } });
  const blob = await res.blob();
  return { kb: Math.round(blob.size / 1024), tipo: blob.type, ancho: img.naturalWidth, alto: img.naturalHeight, url };
}

export default function ImagenesDemo() {
  const comunRef = useRef<HTMLImageElement>(null);
  const nextRef = useRef<HTMLImageElement>(null);
  const [medidas, setMedidas] = useState<{ comun: Medida; next: Medida } | null>(null);
  const [midiendo, setMidiendo] = useState(false);

  async function compararPeso() {
    if (!comunRef.current || !nextRef.current) return;
    setMidiendo(true);
    setMedidas({ comun: await medir(comunRef.current), next: await medir(nextRef.current) });
    setMidiendo(false);
  }

  const ahorro = medidas ? Math.round((1 - medidas.next.kb / medidas.comun.kb) * 100) : 0;

  return (
    <div className="flex flex-col gap-8">
      {/* 1) Peso y formato */}
      <div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Tarjeta titulo={"<img src=\"...\" />"} subtitulo="La etiqueta común de HTML" malo>
            <img ref={comunRef} src={hero.src} alt="Vice City (img común)" className="aspect-video w-full rounded-lg object-cover" />
            {medidas && <Resultado medida={medidas.comun} />}
          </Tarjeta>
          <Tarjeta titulo="<Image /> de next/image" subtitulo="El componente optimizado de Next.js">
            <Image
              ref={nextRef}
              src={hero}
              alt="Vice City (Image de Next.js)"
              sizes="(min-width: 768px) 500px, 90vw"
              className="aspect-video w-full rounded-lg object-cover"
            />
            {medidas && <Resultado medida={medidas.next} />}
          </Tarjeta>
        </div>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
          <button
            onClick={compararPeso}
            disabled={midiendo}
            className="shrink-0 rounded-lg bg-pink-600 px-3 py-2 text-sm font-semibold text-white hover:bg-pink-700 active:scale-95 disabled:bg-zinc-400"
          >
            {midiendo ? "Midiendo…" : "⚖️ Medir cuánto pesa cada una"}
          </button>
          {medidas && (
            <p className="text-sm font-semibold text-emerald-800">
              Se ven iguales, pero con &lt;Image /&gt; el navegador bajó un {ahorro}% menos.
            </p>
          )}
        </div>
        <p className="mt-2 text-xs text-zinc-500">
          <code>&lt;Image /&gt;</code> le pide la foto a <code>/_next/image</code>, que la achica al tamaño en que se va a
          ver (según <code>sizes</code>) y la convierte a un formato liviano (WebP). Además, la carga recién cuando vas
          llegando a ella con el scroll (<em>lazy loading</em>).
        </p>
      </div>

      {/* 2) Layout shift */}
      <SaltoDelDiseno />

      {/* 3) Imágenes de otros sitios */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-3">
          <p className="text-sm font-bold">🌍 Fotos de OTRO sitio (FakeStore, Cloudinary, S3…)</p>
          <p className="text-sm text-zinc-600">
            Hay que autorizar el dominio en <code>next.config.ts</code>. Si no, <code>&lt;Image /&gt;</code> tira este error
            (es de los más comunes):
          </p>
          <p className="rounded-lg border border-red-200 bg-red-50 p-3 font-mono text-xs break-words text-red-700">
            Error: Invalid src prop (https://fakestoreapi.com/img/81fP.jpg) on `next/image`, hostname
            &quot;fakestoreapi.com&quot; is not configured under images in your `next.config.js`
          </p>
          <p className="text-xs text-zinc-500">Después de tocar next.config.ts, reiniciá npm run dev.</p>
        </div>
        <CodeBlock title="next.config.ts (este proyecto lo tiene desde la clase 6)">{`const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "fakestoreapi.com" },
    ],
  },
};`}</CodeBlock>
      </div>

      {/* 4) Fuentes */}
      <Fuentes />

      <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-950">
        🚚 Usar <code>&lt;img&gt;</code> común es mandarle a un celular un <strong>póster gigante enrollado en un
        camión</strong>. Usar <code>&lt;Image /&gt;</code> es imprimirlo del <strong>tamaño exacto</strong> de su pantalla,
        y recién cuando abre esa página.
      </p>
    </div>
  );
}

function Tarjeta({
  titulo,
  subtitulo,
  malo = false,
  children,
}: {
  titulo: string;
  subtitulo: string;
  malo?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={`flex flex-col gap-3 rounded-xl border-2 p-4 ${malo ? "border-zinc-200" : "border-emerald-300"}`}>
      <div>
        <p className="font-mono text-sm font-bold">{titulo}</p>
        <p className="text-xs text-zinc-500">{subtitulo}</p>
      </div>
      {children}
    </div>
  );
}

function Resultado({ medida }: { medida: Medida }) {
  return (
    <div className="rounded-lg bg-zinc-100 p-2 text-xs">
      <p>
        <strong className="text-base">{medida.kb.toLocaleString("es-AR")} KB</strong> · {medida.tipo} · {medida.ancho}×
        {medida.alto} px
      </p>
      <p className="mt-1 break-all font-mono text-zinc-500">{decodeURIComponent(medida.url.replace(window.location.origin, ""))}</p>
    </div>
  );
}

// ─── El "salto" del diseño (CLS, Cumulative Layout Shift) ────────────────────────────────────
// Simulamos una conexión lenta: la foto aparece 1,5 segundos tarde.
//   - <img> sin ancho ni alto: el navegador no sabe cuánto lugar guardar → el texto de abajo SALTA.
//   - <Image />: ya sabe el tamaño (lo sacó del import) → guarda el hueco y nada se mueve.
function SaltoDelDiseno() {
  const [ronda, setRonda] = useState(0); // cada ronda vuelve a simular la carga
  const [visible, setVisible] = useState(true);

  function simular() {
    setVisible(false);
    setRonda((r) => r + 1);
    setTimeout(() => setVisible(true), 1500);
  }

  return (
    <div className="rounded-xl border-2 border-zinc-200 p-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-bold">📐 Simulación: la foto tarda en llegar. ¿Se mueve lo de abajo?</p>
        <button
          onClick={simular}
          className="shrink-0 rounded-lg bg-pink-600 px-3 py-2 text-sm font-semibold text-white hover:bg-pink-700 active:scale-95"
        >
          🐢 Simular conexión lenta
        </button>
      </div>
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-lg bg-zinc-50 p-3">
          <p className="mb-2 font-mono text-xs text-zinc-500">{"<img>"} sin tamaño</p>
          {visible && <img key={ronda} src={hero.src} alt="" className="w-full rounded-md" />}
          <p className="mt-2 rounded-md bg-pink-100 p-2 text-sm text-pink-900">🛒 Botón «Comprar» (¡ojo que salta!)</p>
        </div>
        <div className="rounded-lg bg-zinc-50 p-3">
          <p className="mb-2 font-mono text-xs text-zinc-500">{"<Image />"} con tamaño</p>
          <div className="relative aspect-video w-full overflow-hidden rounded-md bg-zinc-200">
            {visible && <Image key={ronda} src={hero} alt="" fill sizes="(min-width: 768px) 500px, 90vw" className="object-cover" />}
          </div>
          <p className="mt-2 rounded-md bg-pink-100 p-2 text-sm text-pink-900">🛒 Botón «Comprar» (quieto)</p>
        </div>
      </div>
      <p className="mt-3 text-xs text-zinc-500">
        Ese salto es el clásico «fui a tocar un botón y se movió». Google lo mide (se llama <strong>CLS</strong>) y te
        baja el puntaje si pasa.
      </p>
    </div>
  );
}

// ─── Las fuentes ─────────────────────────────────────────────────────────────────────────────
// app/layout.tsx usa next/font/google (Geist). Next.js descarga la fuente AL COMPILAR y la sirve
// desde tu propio sitio: el navegador nunca le pide nada a Google.
function Fuentes() {
  const [fuentes, setFuentes] = useState<{ archivo: string; deGoogle: boolean }[] | null>(null);

  function revisar() {
    const lista = performance
      .getEntriesByType("resource")
      .filter((r) => /\.(woff2?|ttf|otf)(\?|$)/.test(r.name) || r.name.includes("fonts.g"))
      .map((r) => {
        const url = new URL(r.name);
        return { archivo: url.host + url.pathname, deGoogle: url.host.includes("google") || url.host.includes("gstatic") };
      });
    setFuentes(lista);
  }

  const deGoogle = fuentes?.filter((f) => f.deGoogle).length ?? 0;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <div className="flex flex-col gap-3">
        <p className="text-sm font-bold">🔤 Fuentes con next/font/google</p>
        <p className="text-sm text-zinc-600">
          La letra de toda esta página es <strong>Geist</strong>, de Google Fonts. Pero Next.js la descargó al compilar
          y la sirve desde <strong>tu propio dominio</strong>: más rápido (no hay que ir a otro servidor) y más privado
          (Google no se entera de quién visita tu página).
        </p>
        <button
          onClick={revisar}
          className="self-start rounded-lg border-2 border-pink-600 px-3 py-2 text-sm font-semibold text-pink-700 hover:bg-pink-50 active:scale-95"
        >
          🔍 ¿De dónde bajó las fuentes esta página?
        </button>
        {fuentes && (
          <div className="rounded-lg bg-zinc-100 p-3 text-xs">
            <p className="text-sm">
              Pedidos a Google: <strong className="text-emerald-700">{deGoogle}</strong>
              {deGoogle === 0 && " ✅"} · archivos de fuentes: <strong>{fuentes.length}</strong>
            </p>
            <ul className="mt-2 flex flex-col gap-1 font-mono">
              {fuentes.map((f) => (
                <li key={f.archivo} className="break-all text-zinc-600">
                  {f.archivo}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <CodeBlock title="app/layout.tsx">{`import { Geist } from "next/font/google";

const geist = Geist({ subsets: ["latin"] });

<body className={geist.className}>{children}</body>`}</CodeBlock>
    </div>
  );
}
