// app/produccion/practica/api.ts
//
// 🧩 PRÁCTICA (clase 10) · PASO 1.
// La instancia de Axios de la vitrina. Funciona en tu compu… pero la dirección está ESCRITA A MANO.
// Cuando la deployes, el celular de tu cliente va a buscar la API en "localhost:3000", que para
// él es su propio celular. ¡No hay nada ahí!
//
// PASO 1 · Reemplazá la URL por process.env.NEXT_PUBLIC_API_URL (y creá la variable en .env.local).

import axios from "axios";

export const api = axios.create({
  baseURL: "http://localhost:3000/api", // ← PASO 1
  timeout: 5000,
});
