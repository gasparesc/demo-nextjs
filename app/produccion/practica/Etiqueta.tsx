// app/produccion/practica/Etiqueta.tsx
//
// Una etiqueta de color ("Oferta", "Nuevo"). Fijate: las DOS props son obligatorias.
// (No hace falta tocar este archivo: el PASO 5 está en page.tsx.)

export default function Etiqueta({ texto, color }: { texto: string; color: string }) {
  return <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-bold text-white ${color}`}>{texto}</span>;
}
