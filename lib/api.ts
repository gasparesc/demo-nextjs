// lib/api.ts
//
// Clase 9 · Nuestra INSTANCIA de Axios: la configuramos UNA sola vez y la importamos en toda la app.
//
//   import { api } from "@/lib/api";
//   const { data } = await api.get("/productos");          // → GET /api/productos (ya es JSON)
//   await api.post("/productos", { nombre: "Gorra", precio: 9000 }); // sin JSON.stringify
//
// Es como agendar un contacto con marcado rápido: no volvés a escribir la dirección completa
// en 20 archivos.
//
// ¿Por qué baseURL es "/api" y no "http://localhost:4000/api" como en la slide?
// Porque nuestros endpoints viven en ESTE mismo proyecto de Next.js (app/api/...), así que
// alcanza con la ruta. Si tuvieras un backend de Express aparte, acá pondrías su dirección
// completa: baseURL: "http://localhost:4000/api".
//
// Ojo: una ruta como "/api" solo funciona en el NAVEGADOR (que sabe en qué página está).
// Por eso esta instancia se usa desde Client Components. En el servidor no hace falta pegarle
// por HTTP a tu propia API: llamás directo a la función (lib/db-productos.ts).
//
// Clase 10 · La dirección ya NO está escrita a mano: sale de una VARIABLE DE ENTORNO.
//   - En tu compu, de .env.local:        NEXT_PUBLIC_API_URL=http://localhost:3000/api
//   - En Vercel, de Settings → Environment Variables: NEXT_PUBLIC_API_URL=https://tu-proyecto.vercel.app/api
// Mismo código, distinta dirección según dónde corra. Lleva NEXT_PUBLIC_ porque esta instancia se
// usa en Client Components (el navegador tiene que conocerla). Y no es un secreto: es una URL.
//
// Si la variable no existe (por ejemplo, todavía no creaste .env.local), usamos "/api": como
// nuestra API vive en este mismo proyecto, funciona igual.

import axios from "axios";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "/api",
  timeout: 5000, // si el servidor tarda más de 5 segundos, Axios corta y salta al catch
  // withCredentials: true, // ← hace falta si tu backend está en OTRO dominio (Express en :4000)
  //                           y usa cookies. Con la API en el mismo Next.js, las cookies viajan solas.
});

// INTERCEPTOR de respuestas: corre en TODAS las respuestas, antes de que lleguen a tu código.
// Acá lo usamos para avisar cuando la sesión venció o no existe (status 401).
api.interceptors.response.use(
  (response) => response, // si salió bien, la dejamos pasar tal cual
  (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      console.warn("🔒 [Axios] 401: la sesión venció o no iniciaste sesión");
    }
    return Promise.reject(error); // y el error sigue viaje hasta tu catch
  },
);
