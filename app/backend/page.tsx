// app/backend/page.tsx  →  URL: /backend
//
// Clase 9 · Backend con Axios, autenticación y seguridad de rutas.
// Esta página es un "laboratorio": una sección por cada tema de la clase, igual que /estilos,
// /fetching, /formularios y /estado-global. Cada demo es un componente aparte dentro de
// components/backend/.
//
// El recorrido:
//   dónde vive el backend → cómo le pegamos (Axios) → el problema de CORS → crear endpoints en
//   Next.js (route.ts) → dónde guardar el token → proteger rutas (proxy) → el matcher → la regla de oro.
//
// Y la tienda tiene un login de verdad: /backend/ingresar → /backend/panel (la práctica terminada).

import Link from "next/link";
import LabHeader from "@/components/LabHeader";
import DemoSection from "@/components/estilos/DemoSection";
import ArquitecturasDemo from "@/components/backend/ArquitecturasDemo";
import AxiosDemo from "@/components/backend/AxiosDemo";
import CorsDemo from "@/components/backend/CorsDemo";
import RouteHandlersDemo from "@/components/backend/RouteHandlersDemo";
import TokenStorageDemo from "@/components/backend/TokenStorageDemo";
import ProxyDemo from "@/components/backend/ProxyDemo";
import MatcherDemo from "@/components/backend/MatcherDemo";
import DefensaDemo from "@/components/backend/DefensaDemo";

// El índice de arriba: cada link salta a la sección con ese id (#seccion-1, #seccion-2...)
const index = [
  "Dos arquitecturas",
  "Axios",
  "CORS",
  "Route Handlers",
  "¿Dónde guardo el token?",
  "Proxy (middleware)",
  "El matcher",
  "Regla de oro",
];

export default function BackendPage() {
  return (
    <div className="flex flex-col gap-8">
      <LabHeader
        eyebrow="Clase 9 · Backend, autenticación y seguridad"
        title="Laboratorio de backend y auth 🔐"
        description="Hasta ahora los datos vivían en un archivo o venían de una API pública. Hoy conectamos Next.js con un backend de verdad: le pegamos con Axios, creamos endpoints propios, guardamos la sesión en una cookie y protegemos rutas privadas. Probá cada demo y abrí el archivo que se indica abajo."
        items={index}
      />

      <div className="flex flex-col gap-3 rounded-2xl border border-pink-200 bg-pink-50 p-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-pink-950">
          🔐 <strong>Ya hay un login de verdad en la tienda</strong> (la práctica terminada): entrá al panel privado. Sin
          sesión, el proxy te va a mandar al login.
        </p>
        <Link
          href="/backend/panel"
          className="shrink-0 rounded-lg bg-pink-600 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-pink-700"
        >
          Ir a /backend/panel →
        </Link>
      </div>

      <DemoSection
        number={1}
        title="Dos arquitecturas: backend externo vs. todo en Next.js"
        file="components/backend/ArquitecturasDemo.tsx"
        intro={
          <p>
            Ya tienen endpoints armados en Node/Express del módulo anterior. ¿Cómo los unimos con Next.js? Hay dos caminos,
            y <strong>ninguno es «mejor»</strong>: depende del proyecto.
          </p>
        }
      >
        <ArquitecturasDemo />
      </DemoSection>

      <DemoSection
        number={2}
        title="Consumiendo APIs como en la industria: Axios"
        file="components/backend/AxiosDemo.tsx · lib/api.ts"
        intro={
          <p>
            En la clase 6 usamos <code>fetch()</code>. Hoy sumamos <strong>Axios</strong> (
            <code>npm install axios</code>), el cliente HTTP más usado en proyectos reales: te da el JSON listo, manda los
            errores al <code>catch</code> y se configura una sola vez en <code>lib/api.ts</code>.
          </p>
        }
      >
        <AxiosDemo />
      </DemoSection>

      <DemoSection
        number={3}
        title="Backend externo, CORS y el truco de Next.js"
        file="components/backend/CorsDemo.tsx · app/api/externo/productos/route.ts · app/backend/actions.ts"
        intro={
          <p>
            Al llamar a tu Express desde el navegador puede aparecer el clásico error de <strong>CORS</strong>. Si un
            Client Component (<code>:3000</code>) le pide algo a otro origen (<code>:4000</code>), el navegador bloquea la
            respuesta por seguridad. Probá los tres caminos.
          </p>
        }
      >
        <CorsDemo />
      </DemoSection>

      <DemoSection
        number={4}
        title="Pasando el backend a Next.js: Route Handlers (route.ts)"
        file="components/backend/RouteHandlersDemo.tsx · app/api/productos/route.ts · app/api/productos/[id]/route.ts"
        intro={
          <p>
            Si querés todo en un solo proyecto, creás los endpoints directo en Next.js con archivos{" "}
            <code>route.ts</code>. La carpeta es la URL y exportás una función por cada método HTTP: <code>GET</code>,{" "}
            <code>POST</code>, <code>PUT</code>, <code>DELETE</code>.
          </p>
        }
      >
        <RouteHandlersDemo />
      </DemoSection>

      <DemoSection
        number={5}
        title="Autenticación: ¿dónde guardo el token y para qué sirve cada opción?"
        file="components/backend/TokenStorageDemo.tsx · lib/sesion.ts"
        intro={
          <p>
            No hay un único lugar para guardar datos en el navegador: cada opción cumple un rol distinto. En Next.js App
            Router preferimos la <strong>cookie HttpOnly</strong> para la sesión por dos motivos: te protege del XSS y el
            servidor la puede leer. Y en un proyecto real, NextAuth la maneja por vos.
          </p>
        }
      >
        <TokenStorageDemo />
      </DemoSection>

      <DemoSection
        number={6}
        title="Protegiendo rutas: el proxy (middleware.ts / proxy.ts)"
        file="components/backend/ProxyDemo.tsx · proxy.ts"
        intro={
          <p>
            El proxy ejecuta código <strong>ANTES</strong> de que la petición llegue a la página. Vive en la raíz del
            proyecto. Sus usos principales: proteger rutas privadas, redirigir y leer cookies o headers.
          </p>
        }
      >
        <ProxyDemo />
      </DemoSection>

      <DemoSection
        number={7}
        title="Filtrando qué rutas proteger: el matcher"
        file="components/backend/MatcherDemo.tsx · proxy.ts"
        intro={
          <p>
            Por defecto, el proxy corre en <strong>TODAS</strong> las rutas: ¡incluso en las imágenes, el CSS y{" "}
            <code>/login</code>! Con <code>config.matcher</code> elegís exactamente dónde se despierta.
          </p>
        }
      >
        <MatcherDemo />
      </DemoSection>

      <DemoSection
        number={8}
        title="Regla de oro de seguridad + radar moderno"
        file="components/backend/DefensaDemo.tsx · app/api/productos/[id]/route.ts · app/api/inseguro/productos/[id]/route.ts"
        intro={
          <p>
            El proxy es la <strong>primera</strong> barrera, NO la única. Siempre volvé a verificar la sesión dentro de tu
            Server Action, Route Handler o backend antes de devolver o borrar datos.
          </p>
        }
      >
        <DefensaDemo />
      </DemoSection>
    </div>
  );
}
