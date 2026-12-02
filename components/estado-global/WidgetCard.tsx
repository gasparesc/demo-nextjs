// components/estado-global/WidgetCard.tsx
//
// La tarjetita que usan las secciones 5 (Context) y 7 (Zustand) para comparar re-renders.
// Es solo "la parte visual": cada widget de esas secciones lee su dato y se lo pasa a esta tarjeta.

"use client";

import type { RefObject } from "react";
import { RenderCount } from "@/components/estado-global/useRenderFlash";

export default function WidgetCard({
  boxRef,
  countRef,
  titulo,
  valor,
  lee,
}: {
  boxRef: RefObject<HTMLDivElement | null>;
  countRef: RefObject<HTMLSpanElement | null>;
  titulo: string; // ej: "<Saludo />"
  valor: string; // lo que muestra
  lee: string; // qué dato pide, ej: "usuario" (o "nada")
}) {
  return (
    <div ref={boxRef} className="flex flex-col gap-1 rounded-lg border border-zinc-200 bg-white p-3">
      <div className="flex flex-wrap items-center justify-between gap-1">
        <code className="text-xs font-bold">{titulo}</code>
        <RenderCount countRef={countRef} />
      </div>
      <p className="truncate text-lg font-semibold">{valor}</p>
      <p className="text-[11px] text-zinc-500">
        solo lee: <code className="text-pink-700">{lee}</code>
      </p>
    </div>
  );
}
