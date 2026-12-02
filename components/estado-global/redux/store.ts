// components/estado-global/redux/store.ts
//
// Sección 6 · El STORE de Redux: la "caja fuerte" donde vive todo el estado global.
//
// configureStore junta los slices y ya trae configurado lo necesario para usar las
// Redux DevTools (una extensión del navegador para ver cada acción y cada estado).
//
// ¿Por qué una FUNCIÓN que crea el store (makeStore) y no un store suelto?
// En Next.js el servidor atiende a muchos usuarios a la vez: si el store fuera una variable
// global del servidor, ¡todos compartirían el mismo carrito! Por eso se crea uno nuevo por visita.

import { configureStore } from "@reduxjs/toolkit";
import { carritoSlice, historialSlice } from "@/components/estado-global/redux/carritoSlice";

export function makeStore() {
  return configureStore({
    reducer: {
      carrito: carritoSlice.reducer,
      historial: historialSlice.reducer,
    },
  });
}

// Tipos para usar con TypeScript en useSelector y useDispatch
export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
