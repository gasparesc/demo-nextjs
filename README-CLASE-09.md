# Clase 9 · Backend con Axios, autenticación y seguridad de rutas

Hasta la clase 8, los datos vivían en un archivo o venían de una API pública. Hoy conectamos Next.js con un **backend de verdad**: le pegamos con **Axios**, entendemos el error de **CORS**, creamos **endpoints propios** con `route.ts`, guardamos la sesión en una **cookie HttpOnly** y protegemos rutas privadas con el **proxy** (antes `middleware`).

Y hay una novedad en la tienda: **el login ahora funciona de verdad**. Tocá **Ingresar** en la Navbar, entrá con `lucia@vicecity.com` / `vicecity` y vas a llegar a un panel privado.

## Antes de empezar

Esta clase suma **una librería nueva**: Axios. Si bajaste los cambios del repo, instalala:

```bash
npm install
npm run dev
```

> 🔁 Si ya tenías `npm run dev` corriendo, frenalo (`Ctrl+C`) y volvé a levantarlo después del `npm install`.

Abrí [http://localhost:3000/backend](http://localhost:3000/backend) (también está en la Navbar como **Backend y auth**). Es un laboratorio con **una sección por tema** y un índice arriba. Abajo de cada sección, en gris, te dice **en qué archivo está el código**.

> 🖥️ **Tené la terminal a la vista.** Varias demos corren en el servidor (Server Actions, Route Handlers y el proxy), y sus `console.log` aparecen en la terminal donde corre `npm run dev`, no en el navegador.

> 💡 El link **Ingresar** de la Navbar ahora lleva al login nuevo (`/backend/ingresar`). El login de la clase 4 (`/login`) sigue funcionando: está en la tabla de la página de inicio.

## Qué hay de nuevo en el proyecto

```
proxy.ts                        → (actualizado) ahora también protege /backend/panel/*

lib/
├── api.ts                      → La instancia de Axios (baseURL, timeout e interceptor)
├── sesion.ts                   → Usuarios, sesiones y la cookie HttpOnly "sesion"
└── db-productos.ts             → La "base de datos" de mentira de /api/productos

app/
├── api/
│   ├── productos/route.ts      → /api/productos · GET (lista) y POST (crear)
│   ├── productos/[id]/route.ts → /api/productos/1 · GET (uno) y DELETE (¡pide sesión!)
│   ├── externo/productos/      → Hace de cuenta que es tu Express en :4000 (sección 3, CORS)
│   ├── inseguro/productos/[id]/→ Un DELETE que NO valida la sesión (sección 8: lo que NO hay que hacer)
│   └── eco/route.ts            → Te devuelve los headers que le llegaron (sección 2, interceptores)
└── backend/
    ├── page.tsx                → /backend · el laboratorio (una sección por tema)
    ├── actions.ts              → Las Server Actions del laboratorio
    ├── ingresar/               → /backend/ingresar · el login de verdad (la práctica terminada)
    │   ├── page.tsx
    │   ├── LoginForm.tsx       → El formulario, con useActionState
    │   └── actions.ts          → ingresar() y salir(): crean y borran la cookie
    ├── panel/                  → /backend/panel · la zona privada (la práctica terminada)
    │   ├── page.tsx            → Vuelve a validar la sesión (capa 2)
    │   ├── PanelProductos.tsx  → api.get, api.post y api.delete contra /api/productos
    │   └── ventas/[anio]/      → /backend/panel/ventas/2026 · una subruta, también protegida
    └── practica/               → /backend/practica · el PUNTO DE PARTIDA de la práctica
        ├── page.tsx
        ├── ProductosPractica.tsx → Botones que todavía no le piden nada a nadie
        ├── login/              → Un login que todavía no guarda nada
        └── privado/            → Una "zona privada" que hoy ve cualquiera

components/
├── Navbar.tsx                  → (actualizado) links a "Backend y auth" y al login nuevo
└── backend/                    → Una demo por tema
    ├── ArquitecturasDemo.tsx   → Backend externo vs. todo en Next.js
    ├── AxiosDemo.tsx           → fetch vs. Axios, interceptores y timeout
    ├── CorsDemo.tsx            → El error de CORS de verdad y sus dos soluciones
    ├── RouteHandlersDemo.tsx   → Express vs. route.ts
    ├── MiniPostman.tsx         → Para pegarle a la API en vivo
    ├── TokenStorageDemo.tsx    → localStorage, sessionStorage, cookie HttpOnly y NextAuth
    ├── ProxyDemo.tsx           → El proxy en acción
    ├── MatcherDemo.tsx         → El matcher y el bucle infinito
    └── DefensaDemo.tsx         → Ataque con "Postman", cookie falsificada y el radar

package.json                    → (actualizado) axios
```

> 🗄️ **La "base de datos" vive en la memoria del servidor.** Los productos que crees o borres y las sesiones abiertas se pierden cuando reiniciás `npm run dev`. Si después de reiniciar el panel te dice que tu sesión es inválida, es por eso: tu navegador sigue teniendo la cookie, pero el servidor ya no la conoce. ¡Volvé a iniciar sesión!

---

## 1. Dos arquitecturas: backend externo vs. todo en Next.js

**Dónde:** [/backend#seccion-1](http://localhost:3000/backend#seccion-1). **Código:** [components/backend/ArquitecturasDemo.tsx](components/backend/ArquitecturasDemo.tsx).

Ya tienen endpoints armados en Node/Express del módulo anterior. ¿Cómo los unimos con Next.js?

| | 🅰️ Backend externo (separado) | 🅱️ Todo en Next.js (fullstack) |
|---|---|---|
| Cómo es | Next.js (`:3000`) ➔ HTTP ➔ Express (`:4000`) ➔ base de datos | Next.js (UI + API, todo en `:3000`) ➔ base de datos |
| Ideal para… | Una API que consumen **una web, una app móvil o varios equipos** | **MVPs, startups y proyectos rápidos**: un repo, un deploy |
| Ejemplos | Mercado Libre, PedidosYa | Un SaaS de turnos, un portfolio con panel de admin, el MVP de un e-commerce |

1. Pensá qué arquitectura elegirías para cada caso de la grilla y tocá la tarjeta para ver la respuesta.
2. Mirá el recuadro oscuro: **este proyecto hace las dos cosas**. Tiene endpoints propios (`app/api/productos`) y uno que hace de cuenta que es un backend externo (`app/api/externo`).

Ninguna opción es «mejor»: depende del proyecto. Hoy aprendés a trabajar con las dos.

> 🏭 Tener un backend separado es como tener una **fábrica central** que le reparte comida a varios locales (web, app móvil, terceros). Hacer todo en Next.js es un **restaurante con la cocina adentro**: más simple, más rápido y con un solo alquiler.

## 2. Consumiendo APIs como en la industria: Axios ⭐

**Dónde:** [/backend#seccion-2](http://localhost:3000/backend#seccion-2). **Código:** [components/backend/AxiosDemo.tsx](components/backend/AxiosDemo.tsx) y [lib/api.ts](lib/api.ts).

En la clase 6 usamos `fetch()`. Hoy sumamos **Axios** (`npm install axios`), el cliente HTTP más usado en proyectos reales. Se configura **una sola vez** en `lib/api.ts`:

```ts
// lib/api.ts
import axios from "axios";

export const api = axios.create({
  baseURL: "/api", // con un Express aparte: "http://localhost:4000/api"
  timeout: 5000,
});
```

Y después, en cualquier componente:

```ts
import { api } from "@/lib/api";

const { data } = await api.get("/productos"); // ya es JSON
await api.post("/productos", { nombre: "Mouse", precio: 25000 }); // sin JSON.stringify
```

| | `fetch()` nativo | Axios |
|---|---|---|
| Leer el JSON | `await res.json()` (un paso extra) | Ya viene en `response.data` |
| Errores 404 / 500 | **No** salta al `catch`: tenés que chequear `res.ok` a mano | Salta directo al `catch` |
| Mandar un objeto | `JSON.stringify(...)` + header `Content-Type` | Le pasás el objeto y listo |
| Configuración común | Repetís la URL en cada archivo | `baseURL` e **interceptores** en un solo lugar |

1. Elegí **GET /productos** y tocá **Ejecutar los dos**: mismo resultado, pero con fetch hay un paso más.
2. Elegí **GET /ruta-inexistente (404)**: fetch **no** salta al `catch`. Recién explota en `res.json()`, porque Next.js responde una página HTML de error, y el mensaje ni siquiera dice «404». Axios salta al `catch` con `error.response.status === 404`.
3. Elegí **POST /productos**: compará cuánto código hace falta en cada uno.
4. **Interceptores:** tocá `cliente.get("/eco")` con los dos interceptores prendidos. El endpoint te devuelve los headers que le llegaron: `Authorization` y `X-Clase` llegaron **sin que los escribas en el pedido**. Apagá el de request y volvé a probar.
5. **Timeout:** el endpoint tarda 3 segundos. Con `timeout: 1000`, Axios corta al segundo y salta al `catch` con `error.code = "ECONNABORTED"`.

> 📌 **¿Entonces fetch ya no se usa?** ¡Sí! En un **Server Component**, si querés el caché automático de Next.js (`force-cache`, `revalidate`, clase 6), ahí sigue mandando `fetch()`. Para pegarle a tu backend de Express, mandar formularios, manejar tokens y tener el código limpio, Axios brilla.

> 📇 Usar fetch a mano en toda tu app es como marcar el código de área y el número completo cada vez que llamás a un amigo. Crear una instancia de Axios es **guardarlo en contactos con marcado rápido**: apretás `api.get("/productos")` y ya sabe a dónde llamar.

## 3. Backend externo, CORS y el truco de Next.js ⭐

**Dónde:** [/backend#seccion-3](http://localhost:3000/backend#seccion-3). **Código:** [components/backend/CorsDemo.tsx](components/backend/CorsDemo.tsx), [app/api/externo/productos/route.ts](app/api/externo/productos/route.ts) y [app/backend/actions.ts](app/backend/actions.ts).

Si un **Client Component** (que corre en el navegador, en `:3000`) le pide algo a tu Express (`:4000`), el navegador **bloquea la respuesta** por seguridad. Eso es **CORS** (*Cross-Origin Resource Sharing*). Aparece cuando la página y la API tienen distinto **origen** (protocolo + dominio + puerto).

```
Access to XMLHttpRequest at 'http://localhost:4000/api/productos' from origin 'http://localhost:3000'
has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

**Solución 1:** habilitar CORS en Express, con el origen de tu frontend:

```ts
import cors from "cors";
app.use(cors({ origin: "http://localhost:3000", credentials: true }));
```

**Solución 2 (el truco de Next.js):** llamar a Axios desde un **Server Component** o una **Server Action**. ¡De servidor a servidor **no existe CORS**! Y de paso, la URL real de tu backend nunca llega al navegador.

```tsx
// app/productos/page.tsx  (Server Component, sin "use client")
export default async function ProductosPage() {
  const { data } = await api.get("/productos");
  return <Lista items={data} />;
}
```

> 🧪 **¿Cómo hay un error de CORS de verdad sin levantar otro servidor?** Para el navegador, `localhost` y `127.0.0.1` son **orígenes distintos**, aunque sean la misma compu. Si abriste la página en `localhost:3000`, la demo le pide los datos a `127.0.0.1:3000`, como si fuera otro servidor.

1. Tocá **Pedir desde el navegador**: 🚫 bloqueado. Axios solo dice `Network Error`, porque el navegador le esconde la respuesta. Abrí la consola (F12) y vas a ver el error rojo de CORS.
2. Tocá **Pedir con CORS habilitado**: ✅ funciona. El servidor mandó el header `Access-Control-Allow-Origin` (es lo que hace el paquete `cors` de Express).
3. Tocá **Pedir desde el servidor**: ✅ funciona, **sin** el header. Mirá la pestaña **Network**: la URL del backend no aparece, solo la Server Action.
4. Mirá la terminal: el endpoint escribe desde dónde le llegó cada pedido.

> 🧠 Fijate un detalle: en el caso 1, **el servidor respondió igual**. Es el **navegador** el que le esconde la respuesta a tu JavaScript. Por eso CORS no existe entre servidores: no hay navegador en el medio.

> 👮 CORS es como el **guardia de seguridad de un edificio** (el navegador), que no te deja recibir paquetes de desconocidos. Si dos oficinas hablan por **teléfono interno** (servidor a servidor: Next.js ➔ Express), el guardia no interviene.

## 4. Pasando el backend a Next.js: Route Handlers (`route.ts`) ⭐

**Dónde:** [/backend#seccion-4](http://localhost:3000/backend#seccion-4). **Código:** [app/api/productos/route.ts](app/api/productos/route.ts) y [app/api/productos/[id]/route.ts](app/api/productos/[id]/route.ts).

Si querés todo en un solo proyecto, creás los endpoints directo en Next.js con archivos `route.ts`:

- **La carpeta es la URL:** `app/api/productos/route.ts` crea el endpoint `/api/productos`.
- **Exportás una función por método HTTP:** `GET`, `POST`, `PUT`, `DELETE`.

```ts
// app/api/productos/route.ts
import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json([{ id: 1, nombre: "Teclado" }]);
}

export async function POST(req: Request) {
  const body = await req.json(); // como express.json()
  return NextResponse.json({ creado: body }, { status: 201 });
}
```

```ts
// app/api/productos/[id]/route.ts  →  /api/productos/42
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; // "42" (siempre llega como texto)
  // ...
}
```

| ¿Qué uso? | Cuándo |
|---|---|
| **Server Actions** (clase 7) | Formularios y cambios desde **tu propia UI** de Next.js |
| **Route Handlers** (`route.ts`) | Una **API REST** que consuma otra app (móvil, otro equipo), consumirla con Axios o recibir **webhooks**: `app/api/webhooks/mercadopago/route.ts` recibe el aviso de «pago aprobado» de Mercado Pago |

1. En el **Mini Postman**, tocá los ejemplos de arriba y **Send**. Mirá el status de cada uno: `200`, `404` (no existe), `201` (creado), `400` (body inválido).
2. El último, **DELETE**, te da `401`: ese endpoint pide sesión. Lo vemos en la sección 8.
3. Abrí [/api/productos](http://localhost:3000/api/productos) en otra pestaña: vas a ver JSON, no una página.
4. Si rompiste todo, **↺ Restablecer la base de datos**.

> ⚠️ En una misma carpeta **no pueden convivir** `page.tsx` y `route.ts`: los dos responderían la misma URL. Por eso las APIs suelen ir todas juntas en `app/api/`.

> 🚚 Migrar de Express a `route.ts` es como **mudarte de oficina con los mismos muebles**: el código que consulta la base de datos es el mismo. Solo cambia el cartel de la puerta (`export async function GET`).

## 5. Autenticación: ¿dónde guardo el token y para qué sirve cada opción? ⭐

**Dónde:** [/backend#seccion-5](http://localhost:3000/backend#seccion-5). **Código:** [components/backend/TokenStorageDemo.tsx](components/backend/TokenStorageDemo.tsx) y [lib/sesion.ts](lib/sesion.ts).

**Flujo de login:** el usuario envía sus credenciales ➔ el backend las valida ➔ devuelve un **token** (por ejemplo, un JWT) o un ID de sesión. ¿Dónde lo guarda el navegador? No hay un único lugar: cada opción cumple un rol distinto.

| Dónde | ¿Quién puede leerlo? | Persistencia | ¿Para qué conviene? |
|---|---|---|---|
| `localStorage` | Solo el JS del navegador | Para siempre, aunque cierres el navegador | Preferencias de UI (tema, idioma), un carrito de invitado. Apps 100% SPA sin servidor, con cuidado con el XSS |
| `sessionStorage` | Solo el JS del navegador (de esa pestaña) | Hasta que cerrás la **pestaña** | El progreso de un checkout en 3 pasos |
| **Cookie HttpOnly** ⭐ | El **servidor** (Server Components, Server Actions, proxy). El JS del navegador **no** | Lo que diga `maxAge`. Viaja sola en cada pedido | **El token de sesión en Next.js** |

En Next.js App Router preferimos la **cookie HttpOnly** para la sesión por **dos** motivos:

- **Seguridad frente al XSS:** si un script malicioso se cuela en tu página, no la puede leer.
- **Compatibilidad con el servidor:** un Server Component o el proxy **no tienen** `window.localStorage`. Las cookies, en cambio, viajan solas en cada pedido.

```ts
// Solo se puede en una Server Action o un Route Handler
(await cookies()).set("token", jwt, { httpOnly: true, secure: true, sameSite: "lax" });
```

### En un proyecto real: NextAuth (Auth.js)

Hoy hicimos el login a mano ([lib/sesion.ts](lib/sesion.ts)) para entender cómo funciona por dentro. En un proyecto real, **NextAuth** hace todo eso por vos. Y por defecto guarda la sesión como un **JWT encriptado adentro de una cookie HttpOnly**: la fila verde de la tabla.

> ⚠️ NextAuth **no está instalado** en este proyecto. El código es para que veas lo poco que hay que escribir.

**1. Instalar y configurar.** Corré `npm install next-auth@beta` y después `npx auth secret`, que crea `AUTH_SECRET` en `.env.local`. Después armá `auth.ts`, en la raíz:

```ts
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google], // también: GitHub, email, usuario y contraseña...
});
```

**2. Las rutas de la API.** Con una línea en `app/api/auth/[...nextauth]/route.ts` aparecen `/api/auth/signin`, `/callback`, `/signout`…

```ts
import { handlers } from "@/auth";
export const { GET, POST } = handlers;
```

**3. Entrar y salir.** Desde cualquier Server Component:

```tsx
<form action={async () => {
  "use server";
  await signIn("google", { redirectTo: "/panel" });
}}>
  <button>Entrar con Google</button>
</form>
```

**4. Leer la sesión y proteger.** En una página privada (capa 2) y en el proxy (capa 1):

```tsx
const session = await auth();
if (!session) redirect("/login");
return <h1>Hola, {session.user?.name}</h1>;
```

```ts
// proxy.ts
export { auth as proxy } from "@/auth";
```

Después del login, DevTools → **Application** → **Cookies** muestra `authjs.session-token` con el tilde en **HttpOnly**: lo mismo que nuestra cookie `sesion`.

> 💡 **Con un backend externo (Express en otro dominio)**, para que las cookies viajen tenés que agregar `withCredentials: true` en Axios: `axios.create({ baseURL: "http://localhost:4000/api", withCredentials: true })`. Y en Express, `cors({ origin, credentials: true })`.

> 🎒 Elegir dónde guardar datos es como elegir dónde llevar tus cosas: en el **bolsillo de afuera** (localStorage) van cosas prácticas y no críticas, como el ticket del estacionamiento. En una **caja fuerte sellada** (cookie HttpOnly) va el pasaporte que te piden en la frontera (el servidor de Next.js).

## 6. Protegiendo rutas: el proxy (`middleware.ts` / `proxy.ts`) ⭐

**Dónde:** [/backend#seccion-6](http://localhost:3000/backend#seccion-6). **Código:** [proxy.ts](proxy.ts) y [components/backend/ProxyDemo.tsx](components/backend/ProxyDemo.tsx).

El proxy ejecuta código **ANTES** de que la petición llegue a la página. Vive en la **raíz** del proyecto (al lado de `app/`), y solo puede haber uno.

```ts
// proxy.ts
import { NextResponse, type NextRequest } from "next/server";

export function proxy(req: NextRequest) {
  const token = req.cookies.get("sesion");
  if (!token) {
    return NextResponse.redirect(new URL("/backend/ingresar", req.url)); // 🚫 a la entrada
  }
  return NextResponse.next(); // ✅ pasá
}

export const config = { matcher: ["/backend/panel/:path*"] };
```

> 📛 **¿middleware.ts o proxy.ts?** Es lo mismo. Hasta Next.js 15 se llamaba `middleware.ts` (con `export function middleware`). Desde **Next.js 16** se llama `proxy.ts` (con `export function proxy`). Este proyecto usa la 16: fijate qué versión tenés en el `package.json` antes de buscar en la documentación.

1. Con **Cerrar sesión**, tocá **▶ Pedir /backend/panel**: flecha roja. El proxy te redirigió a `/backend/ingresar?desde=/backend/panel`.
2. Tocá **Iniciar sesión (rápido)** y pedí de nuevo: flecha verde.
3. Con la sesión iniciada, pedí **/backend/ingresar**: el proxy te manda al panel (si ya estás logueado, el login no tiene sentido).
4. Mirá la terminal: el proxy escribe `🚫`, `✅` o `↪` en cada decisión.

**La prueba estrella:** entrá a [/backend/panel](http://localhost:3000/backend/panel) con sesión iniciada. DevTools → **Application** → **Cookies** → `localhost`: la cookie `sesion` tiene el tilde en **HttpOnly**. Borrala y recargá: el proxy te patea al login (y te dice de dónde venías).

> ✈️ El proxy es el **control de seguridad del aeropuerto**: revisa tu pasaporte (la cookie) ANTES de dejarte entrar a la sala de embarque (`/backend/panel`). Si no lo tenés, ni siquiera te deja ver la puerta y te manda de vuelta a la entrada.

## 7. Filtrando qué rutas proteger: el matcher

**Dónde:** [/backend#seccion-7](http://localhost:3000/backend#seccion-7). **Código:** [components/backend/MatcherDemo.tsx](components/backend/MatcherDemo.tsx) y el `config` de [proxy.ts](proxy.ts).

Por defecto, el proxy corre en **TODAS** las rutas: ¡incluso en las imágenes, el CSS y `/login`! La solución es exportar un `config` con la propiedad `matcher`:

```ts
export const config = {
  matcher: ["/dashboard/:path*", "/perfil/:path*", "/checkout"],
};
```

`:path*` protege una carpeta y **todas** sus subrutas: `/dashboard`, `/dashboard/ventas` y `/dashboard/ventas/2026`.

1. Prendé y apagá los patrones y mirá qué URLs quedan interceptadas (✅) o ignoradas (—). ¿`/checkout/pago` entra con el patrón `/checkout`? (No: sin `:path*`, es solo esa ruta exacta.)
2. Escribí tus propias URLs en la última fila.
3. Tocá **▶ Visitar /login sin cookie**: con matcher, el proxy ni se despierta en `/login`. Ahora marcá **Sin matcher** y volvé a probar: `/login` redirige a `/login`, que redirige a `/login`… hasta que Chrome corta con **`ERR_TOO_MANY_REDIRECTS`**. Es **el** error clásico cuando prueban el proxy por primera vez.

> ⚡ El matcher además hace la app **más rápida**: en las páginas públicas, las imágenes y el CSS, el proxy ni se despierta.

> 🛃 Sin matcher, el guardia te pediría el pasaporte hasta para ir al baño o mirar la vidriera. Con matcher, le das una lista exacta: «Solo pedí documento en el área VIP (`/dashboard`) y en las oficinas (`/perfil`)».

## 8. Regla de oro de seguridad + radar moderno ⭐

**Dónde:** [/backend#seccion-8](http://localhost:3000/backend#seccion-8). **Código:** [components/backend/DefensaDemo.tsx](components/backend/DefensaDemo.tsx), [app/api/productos/[id]/route.ts](app/api/productos/[id]/route.ts) y [app/api/inseguro/productos/[id]/route.ts](app/api/inseguro/productos/[id]/route.ts).

**Regla de oro:** el proxy es la **primera** barrera (UX y redirección rápida), **NO la única**. Siempre volvé a verificar el token dentro de tu Server Action, Route Handler o backend **antes** de devolver o borrar datos. Se llama **defensa en profundidad**:

- 🚪 **Capa 1 · Proxy:** ¿hay cookie? Si no, al login. Rápido, pero solo mira que la cookie **exista**.
- 🔐 **Capa 2 · Validación real:** ¿el token es **válido**? En cada endpoint, Server Action y página privada.

```ts
export async function DELETE(req: Request) {
  const token = (await cookies()).get("token");
  if (!token) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  /* borrar dato */
}
```

1. **Ataque con Postman:** el atacante no entra a `/backend/panel` (el proxy lo frenaría). Le pega directo a la API, sin cookie. Tocá el botón rojo: `/api/inseguro/productos/3` **no valida y borra el producto** 😱. Tocá el verde: `/api/productos/3` responde `401`.
2. **Cookie falsificada:** cerrá la sesión (sección 6) y tocá **1. Falsificar cookie**. Así creás una cookie `sesion=soy-un-hacker`. Con **2. Pedir /backend/panel**, el proxy te deja pasar (¡vio una cookie!), pero la página valida el token y te saca. Con **3. DELETE a la API**, la API tampoco se la cree: `401`. Al final, borrá la cookie falsa.

En producción, rara vez se programa todo el sistema de usuarios desde cero. Hoy lo hicimos a mano ([lib/sesion.ts](lib/sesion.ts)) para entender cómo funciona por dentro. Para tu proyecto, mirá estas opciones:

| Librería | Tipo | Cuándo elegirla |
|---|---|---|
| **Clerk** | Servicio, plug & play | Querés lanzar hoy, con login de Google y la UI ya hecha |
| **Auth.js** (NextAuth) | Open source | Querés los usuarios en tu propia base de datos (PostgreSQL, MongoDB), sin depender de un tercero |
| **Better Auth** | Open source | Lo mismo, con una alternativa más moderna |

> 🏢 El proxy es el **portero del edificio**, que frena a los desconocidos en la entrada. Pero igual cerrás con llave la puerta de tu departamento (validar el token en el endpoint) por si alguien se coló por la escalera.

---

## 🧩 Práctica: Axios + API interna + login protegido

Esta práctica no está en `/backend`: se abre aparte.

**Punto de partida:** [/backend/practica](http://localhost:3000/backend/practica) → la carpeta [app/backend/practica/](app/backend/practica/page.tsx).
**Versión terminada:** el login de la tienda. Andá a [/backend/panel](http://localhost:3000/backend/panel). El código está en [lib/api.ts](lib/api.ts), [app/api/productos/route.ts](app/api/productos/route.ts), [app/backend/ingresar/actions.ts](app/backend/ingresar/actions.ts), [app/backend/panel/](app/backend/panel/page.tsx) y [proxy.ts](proxy.ts).

En el punto de partida **nada funciona**: los botones de productos solo escriben en la consola, el login no guarda nada y la «zona privada» la ve cualquiera. Seguí los pasos **en orden** y guardá después de cada uno.

### Parte A · Axios + Route Handler

**1. Creá tu endpoint.** Hacé un archivo nuevo en `app/api/practica/productos/route.ts` (vas a tener que crear las carpetas `practica` y `productos` adentro de `app/api/`):

```ts
import { NextResponse } from "next/server";

type Producto = { id: number; nombre: string; precio: number };

// La "base de datos": un array en memoria (se borra al reiniciar npm run dev)
const productos: Producto[] = [
  { id: 1, nombre: "Remera Vice City", precio: 15000 },
  { id: 2, nombre: "Gorra Flamingo", precio: 9000 },
];

// GET /api/practica/productos → la lista
export async function GET() {
  return NextResponse.json(productos);
}

// POST /api/practica/productos → crea uno con lo que llega en el body
export async function POST(request: Request) {
  const body = await request.json();
  const nuevo = { id: productos.length + 1, nombre: body.nombre, precio: Number(body.precio) };
  productos.push(nuevo);
  return NextResponse.json({ creado: nuevo }, { status: 201 });
}
```

Probalo: abrí [/api/practica/productos](http://localhost:3000/api/practica/productos) en el navegador. Tenés que ver el JSON con los 2 productos.

**2. Creá tu instancia de Axios.** En la carpeta de la práctica, un archivo nuevo `app/backend/practica/api.ts`:

```ts
import axios from "axios";

export const api = axios.create({
  baseURL: "/api/practica", // ← todo lo que pidas va a empezar con esto
  timeout: 5000,
});
```

> En este proyecto Axios ya está instalado. En uno tuyo: `npm install axios`.

**3. Usá `api.get` y `api.post`.** En [ProductosPractica.tsx](app/backend/practica/ProductosPractica.tsx), descomentá los imports y reemplazá los tres `console.log`:

```tsx
import axios from "axios";
import { api } from "./api";

async function cargar() {
  const { data } = await api.get("/productos"); // → GET /api/practica/productos. ¡Ya es JSON!
  setProductos(data);
}

async function agregar(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault();
  await api.post("/productos", { nombre, precio: Number(precio) }); // sin JSON.stringify
  setNombre("");
  setPrecio("");
  await cargar();
}

async function probarError() {
  try {
    await api.get("/ruta-inexistente");
  } catch (error) {
    if (axios.isAxiosError(error)) {
      setMensaje(`Saltó al catch con status ${error.response?.status}`);
    }
  }
}
```

Y borrá las dos líneas `// eslint-disable-next-line` de arriba: ya usás `setProductos` y `setMensaje`.

Probá: **Cargar productos** muestra los 2, **Agregar** suma uno nuevo y **Probar /ruta-inexistente** dice `Saltó al catch con status 404`. Fijate lo limpio que queda: sin `res.json()` y sin chequear `res.ok`.

### Parte B · Login + protección de rutas

**4. Guardá la cookie al iniciar sesión.** En [login/actions.ts](app/backend/practica/login/actions.ts), descomentá los imports y completá `iniciarSesion`:

```ts
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function iniciarSesion(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  // 1) Validar las credenciales
  if (email !== "alumno@bootcamp.com" || password !== "123456") {
    redirect("/backend/practica/login?error=1");
  }

  // 2) Guardar la cookie HttpOnly
  (await cookies()).set("sesion-practica", "token-de-prueba", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60, // 1 hora
  });

  // 3) A la zona privada
  redirect("/backend/practica/privado");
}
```

Probá: en el [login de práctica](http://localhost:3000/backend/practica/login), tocá **Ingresar**. Llegás a la zona privada. Probá también con una contraseña incorrecta.

> ⚠️ El `redirect()` va **afuera** de cualquier `try/catch`: por dentro funciona tirando un error especial que Next.js atrapa. Si lo metés en un `try`, tu `catch` se lo «come» y no redirige.

**5. Protegé la zona privada con el proxy.** Abrí [proxy.ts](proxy.ts) (en la raíz del proyecto, no adentro de `app/`). Descomentá el bloque del **PASO 5** y agregá la ruta al `matcher`:

```ts
if (pathname.startsWith("/backend/practica/privado")) {
  const token = request.cookies.get("sesion-practica");
  if (!token) {
    return NextResponse.redirect(new URL("/backend/practica/login", request.url));
  }
  return NextResponse.next();
}

// ...

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/backend/panel/:path*",
    "/backend/ingresar",
    "/backend/practica/privado/:path*", // ← nuevo
  ],
};
```

> ¿Por qué no un `proxy.ts` nuevo, como en la slide? Porque **solo puede haber uno por proyecto**, y este ya existe (protege el panel terminado). Un proxy puede cuidar varias zonas: es lo mismo.

**6. Cerrá sesión.** En el mismo [login/actions.ts](app/backend/practica/login/actions.ts), completá `cerrarSesion`:

```ts
export async function cerrarSesion() {
  (await cookies()).delete("sesion-practica");
  redirect("/backend/practica/login");
}
```

**¡A probarlo!**

1. Tocá **Cerrar sesión** en la zona privada: volvés al login.
2. Escribí a mano [/backend/practica/privado](http://localhost:3000/backend/practica/privado) en la barra: el proxy te patea al login.
3. Iniciá sesión y entrá. DevTools → **Application** → **Cookies** → `localhost`: mirá el tilde de **HttpOnly** en `sesion-practica`. Borrala a mano y recargá: de vuelta al login.

**Bonus · La capa 2.** Hoy el proxy solo mira que la cookie **exista**: si la creás a mano en DevTools con cualquier valor, entrás. Agregá la validación en [privado/page.tsx](app/backend/practica/privado/page.tsx), que es un Server Component:

```tsx
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function PrivadoPage() {
  const token = (await cookies()).get("sesion-practica")?.value;
  if (token !== "token-de-prueba") redirect("/backend/practica/login");
  // ...el return queda igual
}
```

(En un proyecto real, ese token se genera al azar en cada login y se busca en la base de datos. Mirá cómo lo hace [lib/sesion.ts](lib/sesion.ts).)

> 📌 Fijate que la `baseURL` de tu `api.ts` quedó **escrita a mano**. En la clase 10 la pasamos a una **variable de entorno** (`.env`), que es como se hace en un proyecto real antes de subirlo a internet.

---

## Errores que te podés cruzar

| Error | Qué pasa y cómo arreglarlo |
|---|---|
| `has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header...` | Le pediste algo a otro origen desde el navegador. Habilitá CORS en tu Express (`app.use(cors({ origin: "http://localhost:3000" }))`) o hacé el pedido desde un Server Component o una Server Action. |
| `AxiosError: Network Error` | Axios no recibió respuesta: CORS (mirá la consola), el backend está apagado o la `baseURL` apunta a un puerto equivocado. |
| `AxiosError: Request failed with status code 404` | La URL no existe. Revisá la `baseURL` más la ruta: con `baseURL: "/api/practica"`, `api.get("/productos")` pide `/api/practica/productos`. ¿Creaste la carpeta y el `route.ts` en el lugar correcto? |
| `SyntaxError: Unexpected token '<', "<!DOCTYPE "... is not valid JSON` | Con `fetch`, la URL dio 404 y Next.js te mandó una página HTML. `res.json()` no la puede leer. Chequeá `res.ok` (o usá Axios). |
| `Module not found: Can't resolve 'axios'` | Te falta la librería nueva. Corré `npm install` y reiniciá `npm run dev`. |
| `Cookies can only be modified in a Server Action or Route Handler` | Intentaste `cookies().set()` o `.delete()` mientras se dibujaba una página. Solo se puede en una Server Action (`"use server"`) o en un `route.ts`. |
| El proxy no hace nada (y no escribe en la terminal) | El archivo tiene que estar en la **raíz** del proyecto, al lado de `app/` (no adentro), y la ruta tiene que estar en el `matcher`. Si lo tocaste con `npm run dev` corriendo, reinicialo. |
| `The "middleware" file convention is deprecated. Please use "proxy" instead.` | Seguiste un tutorial viejo. En Next.js 16, el archivo es `proxy.ts` y la función se llama `proxy`. |
| `ERR_TOO_MANY_REDIRECTS` («te redireccionó demasiadas veces») | El proxy redirige a una ruta que él mismo intercepta (por ejemplo, `/login` → `/login`). Sacá esa ruta del `matcher`. |
| El login funciona pero el proxy igual te manda al login | La cookie no se guardó con el nombre que busca el proxy, o le pusiste un `path` distinto de `"/"`. Mirala en DevTools → Application → Cookies. |
| El panel dice que tu sesión es inválida | Reiniciaste `npm run dev` y las sesiones (que viven en memoria) se borraron. Volvé a iniciar sesión. |
| El `redirect()` del login no redirige | Está adentro de un `try/catch`. Sacalo afuera. |
