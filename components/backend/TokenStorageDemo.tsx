// components/backend/TokenStorageDemo.tsx
//
// Sección 5 · Autenticación: ¿dónde guardo el token y para qué sirve cada opción?
//
// Arriba: la tabla comparativa (localStorage, sessionStorage y cookie HttpOnly).
// Abajo: cómo se hace en un proyecto real con NextAuth (Auth.js), en 4 pasos.
// La librería NO está instalada en este proyecto: mostramos el código para que veas lo poco que
// hay que escribir. Lo que hicimos a mano en lib/sesion.ts, NextAuth lo resuelve solo.
//
// Es un Server Component: solo muestra contenido.

import CodeBlock from "@/components/estilos/CodeBlock";

const filas = [
  {
    badge: "localStorage",
    color: "bg-sky-100 text-sky-800",
    quien: "Solo el JavaScript del navegador",
    dura: "Para siempre (hasta que lo borres), aunque cierres el navegador",
    para: "Preferencias de UI (tema, idioma), un carrito de invitado. Apps 100% SPA sin servidor, con cuidado con el XSS.",
    ejemplo: 'localStorage.setItem("theme", "dark")',
  },
  {
    badge: "sessionStorage",
    color: "bg-violet-100 text-violet-800",
    quien: "Solo el JavaScript del navegador (de esa pestaña)",
    dura: "Hasta que cerrás la PESTAÑA",
    para: "Datos temporales: el progreso de un checkout en 3 pasos mientras la pestaña está abierta.",
    ejemplo: 'sessionStorage.setItem("paso", "2")',
  },
  {
    badge: "Cookie HttpOnly ⭐",
    color: "bg-emerald-600 text-white",
    quien: "El SERVIDOR (Server Components, Server Actions, proxy). El JS del navegador NO.",
    dura: "Lo que diga maxAge (ej: 2 horas). Viaja sola en cada pedido.",
    para: "El token de sesión en Next.js: te protege del XSS y el servidor la puede leer.",
    ejemplo: '(await cookies()).set("token", jwt, { httpOnly: true, secure: true, sameSite: "lax" })',
  },
];

// Los 4 pasos de NextAuth, con lo que hicimos a mano al lado para comparar
const pasos = [
  {
    titulo: "1. Instalar y configurar",
    archivo: "auth.ts (en la raíz)",
    aMano: "lib/sesion.ts: usuarios, tabla de sesiones, crear el token, la cookie…",
    codigo: `// npm install next-auth@beta
// npx auth secret   → crea AUTH_SECRET en .env.local
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google], // también: GitHub, email, usuario y contraseña...
});`,
  },
  {
    titulo: "2. Las rutas de la API",
    archivo: "app/api/auth/[...nextauth]/route.ts",
    aMano: "Nada: usamos Server Actions. NextAuth arma solo /api/auth/signin, /callback, /signout…",
    codigo: `import { handlers } from "@/auth";

// Una línea: todos los endpoints del login
export const { GET, POST } = handlers;`,
  },
  {
    titulo: "3. Botones de entrar y salir",
    archivo: "cualquier Server Component",
    aMano: "app/backend/ingresar/actions.ts: validar, abrirSesion(), redirect…",
    codigo: `import { signIn, signOut } from "@/auth";

<form action={async () => {
  "use server";
  await signIn("google", { redirectTo: "/panel" });
}}>
  <button>Entrar con Google</button>
</form>`,
  },
  {
    titulo: "4. Leer la sesión y proteger",
    archivo: "page.tsx · proxy.ts",
    aMano: "usuarioActual() en cada página y el if de la cookie en proxy.ts",
    codigo: `// En una página privada (capa 2)
const session = await auth();
if (!session) redirect("/login");
return <h1>Hola, {session.user?.name}</h1>;

// proxy.ts (capa 1)
export { auth as proxy } from "@/auth";`,
  },
];

export default function TokenStorageDemo() {
  return (
    <div className="flex flex-col gap-8">
      <p className="rounded-xl bg-zinc-100 p-4 text-sm text-zinc-700">
        <strong>Flujo de login:</strong> el usuario envía sus credenciales ➔ el backend las valida ➔ devuelve un{" "}
        <strong>token</strong> (por ejemplo, un JWT) o un ID de sesión. La pregunta es: ¿dónde lo guarda el navegador?
      </p>

      {/* La tabla comparativa */}
      <div className="overflow-x-auto rounded-xl border border-zinc-200">
        <table className="w-full min-w-[44rem] text-left text-sm">
          <thead className="bg-zinc-100 text-zinc-600">
            <tr>
              <th className="px-3 py-2 font-medium">Dónde se guarda</th>
              <th className="px-3 py-2 font-medium">¿Quién puede leerlo?</th>
              <th className="px-3 py-2 font-medium">Persistencia</th>
              <th className="px-3 py-2 font-medium">¿Para qué conviene?</th>
            </tr>
          </thead>
          <tbody>
            {filas.map((f) => (
              <tr key={f.badge} className="border-t border-zinc-100 align-top">
                <td className="px-3 py-3">
                  <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${f.color}`}>
                    {f.badge}
                  </span>
                </td>
                <td className="px-3 py-3 text-zinc-700">{f.quien}</td>
                <td className="px-3 py-3 text-zinc-700">{f.dura}</td>
                <td className="px-3 py-3 text-zinc-700">
                  {f.para}
                  <code className="mt-1 block break-all text-xs text-pink-700">{f.ejemplo}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="-mt-6 text-xs text-zinc-500">
        💡 Tip Axios con backend externo: <code>axios.create({"{ baseURL, withCredentials: true }"})</code> para que las
        cookies viajen a otro dominio.
      </p>

      {/* NextAuth */}
      <div className="rounded-xl border-2 border-zinc-900 p-4 sm:p-5">
        <p className="text-lg font-bold">🔑 En un proyecto real: NextAuth (Auth.js)</p>
        <p className="mt-1 text-sm text-zinc-600">
          Todo lo que hicimos a mano en <code>lib/sesion.ts</code> (validar, crear el token, guardarlo en una cookie
          HttpOnly, leerlo en el servidor), NextAuth lo resuelve solo. Y por defecto guarda la sesión como un{" "}
          <strong>JWT encriptado adentro de una cookie HttpOnly</strong>: exactamente la fila verde de la tabla.
        </p>

        <div className="mt-5 flex flex-col gap-5">
          {pasos.map((p) => (
            <div key={p.titulo} className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
              <div className="min-w-0">
                <p className="font-semibold">{p.titulo}</p>
                <p className="font-mono text-xs text-pink-700">{p.archivo}</p>
                <p className="mt-2 rounded-lg bg-zinc-50 p-2 text-xs text-zinc-600">
                  <strong>A mano (hoy):</strong> {p.aMano}
                </p>
              </div>
              <CodeBlock title={p.archivo}>{p.codigo}</CodeBlock>
            </div>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
          <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-950">
            🍪 Después del login, mirá DevTools → Application → Cookies: vas a ver <code>authjs.session-token</code> con el
            tilde en <strong>HttpOnly</strong>. Lo mismo que nuestra cookie <code>sesion</code>.
          </p>
          <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-950">
            ⚠️ Esta librería <strong>no está instalada</strong> en este proyecto: el código es para que veas cómo queda. Para
            usarla vas a necesitar el <code>.env</code> con las claves (clase 10) y las credenciales de Google.
          </p>
        </div>
      </div>

      <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-950">
        🎒 Elegir dónde guardar datos es como elegir dónde llevar tus cosas: en el <strong>bolsillo de afuera</strong>{" "}
        (localStorage) van cosas prácticas y no críticas, como el ticket del estacionamiento. En una{" "}
        <strong>caja fuerte sellada</strong> (cookie HttpOnly) va el pasaporte que te piden en la frontera (el servidor de
        Next.js).
      </p>
    </div>
  );
}
