// components/estado-global/useTiendaStore.ts
//
// Sección 7 · Los MISMOS 4 datos de la sección 5 (usuario, tema, idioma, carrito), pero en Zustand.
//
// La diferencia clave es la SUSCRIPCIÓN SELECTIVA: cada componente pide un dato con un selector,
//   const usuario = useTiendaStore((state) => state.usuario);
// y Zustand solo lo vuelve a dibujar si cambió ESE dato. Si cambia el carrito, a <Saludo /> no le llega nada.

import { create } from "zustand";

type Tema = "claro" | "oscuro";
type Idioma = "es" | "en";

const usuarios = ["Lucia", "Jason", "Tommy"];

type TiendaStore = {
  usuario: string;
  tema: Tema;
  idioma: Idioma;
  carrito: number;
  cambiarUsuario: () => void;
  cambiarTema: () => void;
  cambiarIdioma: () => void;
  sumarAlCarrito: () => void;
};

export const useTiendaStore = create<TiendaStore>((set) => ({
  usuario: usuarios[0],
  tema: "claro",
  idioma: "es",
  carrito: 0,
  cambiarUsuario: () => set((s) => ({ usuario: usuarios[(usuarios.indexOf(s.usuario) + 1) % usuarios.length] })),
  cambiarTema: () => set((s) => ({ tema: s.tema === "claro" ? "oscuro" : "claro" })),
  cambiarIdioma: () => set((s) => ({ idioma: s.idioma === "es" ? "en" : "es" })),
  sumarAlCarrito: () => set((s) => ({ carrito: s.carrito + 1 })),
}));
