// components/estado-global/redux/carritoSlice.ts
//
// Sección 6 · Un "slice" de Redux Toolkit: una PORCIÓN del store, con su estado inicial y sus reducers.
//
// Un reducer es una función que recibe el estado actual y una acción, y calcula el estado nuevo.
// createSlice además nos arma solo las "action creators": carritoSlice.actions.agregar(...).
//
// ¿Pero no era que el estado no se modifica directamente? ¡Exacto! Redux Toolkit usa por adentro
// una librería (Immer) que nos deja escribir state.items.push(...) y por detrás arma un objeto nuevo.

import { createSlice, isAnyOf, type PayloadAction } from "@reduxjs/toolkit";

type ItemCarrito = { id: string; nombre: string; precio: number };

export const carritoSlice = createSlice({
  name: "carrito",
  initialState: { items: [] as ItemCarrito[] },
  reducers: {
    agregar: (state, action: PayloadAction<ItemCarrito>) => {
      state.items.push(action.payload);
    },
    quitarUltimo: (state) => {
      state.items.pop();
    },
    vaciar: (state) => {
      state.items = [];
    },
  },
});

export const { agregar, quitarUltimo, vaciar } = carritoSlice.actions;

// Un segundo slice, para la demo: el "libro de auditoría" del banco.
// No tiene reducers propios: escucha las acciones del carrito y las anota (la más nueva arriba).
export type Movimiento = { numero: number; type: string; payload: string };

export const historialSlice = createSlice({
  name: "historial",
  initialState: [] as Movimiento[],
  reducers: {},
  extraReducers: (builder) => {
    builder.addMatcher(isAnyOf(agregar, quitarUltimo, vaciar), (state, action) => {
      state.unshift({
        numero: state.length + 1,
        type: action.type,
        payload: action.payload === undefined ? "—" : JSON.stringify(action.payload),
      });
    });
  },
});
