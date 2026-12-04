// app/produccion/vitrina/Etiqueta.tsx
//
// Una etiqueta de color ("Oferta", "Nuevo"). Las DOS props son obligatorias: si te olvidás
// "color", npm run dev la muestra igual… pero npm run build falla (PASO 5 de la práctica).

export default function Etiqueta({ texto, color }: { texto: string; color: string }) {
  return <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-bold text-white ${color}`}>{texto}</span>;
}
