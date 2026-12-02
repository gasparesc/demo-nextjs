// components/estado-global/useRenderFlash.tsx
//
// Una herramienta para la clase, no un tema de la clase: no hace falta entenderla para seguir las demos.
//
// Sirve para VER los re-renders. Cada vez que un componente que la usa se vuelve a dibujar:
//   - su caja hace un destello naranja, y
//   - el contador "re-renders" suma 1.
//
// ¿Cómo sabe que se volvió a dibujar? Con un useEffect SIN array de dependencias, que (como
// vimos en la clase 6) se ejecuta después de CADA render. Para no causar renders nuevos, no
// usamos useState: escribimos el número directo en el HTML a través de una ref.
//
// Detalle: los contadores arrancan en 0 un instante DESPUÉS de cargar la página. Así no cuentan
// el primer dibujo (ni el doble que hace el Strict Mode en desarrollo): solo cuentan los
// re-renders que provocás vos.

"use client";

import { useEffect, useRef, type RefObject } from "react";

// Nombre del "evento" que avisa a todos los contadores que vuelvan a 0
const RESET_EVENT = "estado-global:reset-renders";

export function useRenderFlash() {
  const boxRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const renders = useRef(0);
  const ready = useRef(false);

  // Después de CADA render (no tiene array de dependencias)
  useEffect(() => {
    if (!ready.current) return; // el primer dibujo no cuenta
    renders.current += 1;
    if (countRef.current) countRef.current.textContent = String(renders.current);
    boxRef.current?.animate(
      [
        { boxShadow: "0 0 0 4px rgb(251 146 60)", backgroundColor: "rgb(255 237 213)" },
        { boxShadow: "0 0 0 0 rgb(251 146 60 / 0)" },
      ],
      { duration: 700, easing: "ease-out" },
    );
  });

  // Una sola vez: arrancar en 0 y escuchar el botón "Contadores a 0"
  useEffect(() => {
    function reset() {
      ready.current = true;
      renders.current = 0;
      if (countRef.current) countRef.current.textContent = "0";
    }
    const timer = setTimeout(reset, 0);
    window.addEventListener(RESET_EVENT, reset);
    return () => {
      clearTimeout(timer);
      window.removeEventListener(RESET_EVENT, reset);
    };
  }, []);

  return { boxRef, countRef };
}

// El numerito "re-renders: N" que se pone adentro de cada caja
export function RenderCount({ countRef }: { countRef: RefObject<HTMLSpanElement | null> }) {
  return (
    <span className="shrink-0 rounded-full bg-orange-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-orange-800">
      re-renders: <span ref={countRef}>0</span>
    </span>
  );
}

// Botón que pone TODOS los contadores de la página en 0
export function ResetRendersButton() {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(RESET_EVENT))}
      className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100"
    >
      ↺ Contadores a 0
    </button>
  );
}
