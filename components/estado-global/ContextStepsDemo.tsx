// components/estado-global/ContextStepsDemo.tsx
//
// Sección 3 · Context API en 3 pasos: CREAR → PROVEER → CONSUMIR.
//
// El ejemplo: la "configuración" de una mini tienda, con el TEMA (claro/oscuro) y el IDIOMA.
// Son datos que usa toda la tienda y que cambian muy de vez en cuando: el caso ideal para Context.
//
// Los 3 pasos están acá abajo, marcados con PASO 1, 2 y 3. Es exactamente el mismo patrón que
// usa el carrito de verdad (context/CartContext.tsx).
//
// Al final: ¿qué pasa si un componente usa el contexto pero NO está adentro del Provider?

"use client";

import { Component, createContext, useContext, useState, type ReactNode } from "react";
import CodeBlock from "@/components/estilos/CodeBlock";

type Tema = "claro" | "oscuro";
type Idioma = "es" | "en";

type ConfigContextValue = {
  tema: Tema;
  idioma: Idioma;
  cambiarTema: () => void;
  cambiarIdioma: () => void;
};

// PASO 1 · CREAR el contexto (arranca en null: todavía nadie lo "transmite")
const ConfigContext = createContext<ConfigContextValue | null>(null);

// PASO 2 · PROVEER: un componente que guarda el estado (useState de siempre) y lo transmite
function ConfigProvider({ children }: { children: ReactNode }) {
  const [tema, setTema] = useState<Tema>("claro");
  const [idioma, setIdioma] = useState<Idioma>("es");

  const cambiarTema = () => setTema((t) => (t === "claro" ? "oscuro" : "claro"));
  const cambiarIdioma = () => setIdioma((i) => (i === "es" ? "en" : "es"));

  return (
    <ConfigContext.Provider value={{ tema, idioma, cambiarTema, cambiarIdioma }}>{children}</ConfigContext.Provider>
  );
}

// PASO 3 · CONSUMIR: un custom hook, para no repetir useContext(ConfigContext) en cada archivo
function useConfig() {
  const context = useContext(ConfigContext);
  if (!context) {
    throw new Error("useConfig() se usó afuera de <ConfigProvider>");
  }
  return context;
}

// Los textos en los dos idiomas
const textos = {
  es: { hola: "¡Bienvenido a Leonida Store!", agregar: "Agregar", tema: "Cambiar tema", idioma: "🌐 English" },
  en: { hola: "Welcome to Leonida Store!", agregar: "Add to cart", tema: "Toggle theme", idioma: "🌐 Español" },
};

export default function ContextStepsDemo() {
  const [mostrarSinProvider, setMostrarSinProvider] = useState(false);

  return (
    <div className="flex flex-col gap-8">
      {/* Los 3 pasos */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Paso numero={1} titulo="Crear" descripcion="Un «canal» vacío, afuera de cualquier componente.">
          <CodeBlock>{`import { createContext } from "react";

const ConfigContext =
  createContext(null);`}</CodeBlock>
        </Paso>
        <Paso
          numero={2}
          titulo="Proveer 📶"
          descripcion="El módem: guarda el estado con useState y lo transmite a todo lo que envuelve."
        >
          <CodeBlock>{`function ConfigProvider({ children }) {
  const [tema, setTema] = useState("claro");
  // ...

  return (
    <ConfigContext.Provider
      value={{ tema, cambiarTema }}
    >
      {children}
    </ConfigContext.Provider>
  );
}`}</CodeBlock>
        </Paso>
        <Paso
          numero={3}
          titulo="Consumir"
          descripcion="Cualquier hijo, a cualquier profundidad, se conecta. Mejor con un custom hook."
        >
          <CodeBlock>{`function useConfig() {
  return useContext(ConfigContext);
}

// En cualquier componente de adentro:
function BotonTema() {
  const { tema, cambiarTema } = useConfig();
  return (
    <button onClick={cambiarTema}>
      {tema}
    </button>
  );
}`}</CodeBlock>
        </Paso>
      </div>

      {/* La demo en vivo */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div>
          <p className="mb-2 text-sm font-semibold">En vivo: una mini tienda envuelta en {"<ConfigProvider>"}</p>
          {/* El Provider envuelve SOLO esta sección (no hace falta envolver toda la app) */}
          <ConfigProvider>
            <MiniTienda />
          </ConfigProvider>
        </div>

        <div className="flex flex-col gap-3 text-sm">
          <ol className="list-decimal space-y-1 pl-5 text-zinc-600">
            <li>
              Tocá <strong>Cambiar tema</strong> y <strong>English</strong>: están en el pie de la tienda, en el fondo
              del árbol.
            </li>
            <li>
              Cambian el encabezado, las tarjetas y los botones, y ninguno de ellos recibió una sola prop: todos usan{" "}
              <code>useConfig()</code>.
            </li>
            <li>
              Por adentro es un <code>useState</code> común y corriente. Lo nuevo es solamente cómo se{" "}
              <strong>transmite</strong>.
            </li>
          </ol>
          <CodeBlock title="Cómo está armada">{`<ConfigProvider>          {/* 📶 el módem */}
  <MiniTienda>
    <Encabezado />        {/* useConfig() */}
    <Tarjeta />           {/* useConfig() */}
    <Tarjeta />           {/* useConfig() */}
    <Pie>
      <BotonesConfig />   {/* useConfig() */}
    </Pie>
  </MiniTienda>
</ConfigProvider>`}</CodeBlock>
          <p className="rounded-lg bg-sky-50 p-3 text-sky-900">
            📶 <strong>El Wi-Fi de tu casa:</strong> instalás el módem (Provider) en la entrada y cualquier celular de
            cualquier habitación se conecta directo, sin tirar cables (props) por los pasillos.
          </p>
        </div>
      </div>

      {/* ¿Y si me olvido del Provider? */}
      <div className="rounded-xl border border-amber-300 bg-amber-50/50 p-5">
        <p className="font-semibold">⚠️ ¿Y si un componente usa el contexto afuera del Provider?</p>
        <p className="mt-1 text-sm text-zinc-700">
          Es como querer conectarte al Wi-Fi de tu casa desde la casa del vecino: no hay señal. Por eso nuestro custom
          hook revisa si hay Provider y, si no, tira un error que dice <strong>exactamente</strong> qué pasó (en vez del
          misterioso <code>Cannot read properties of null</code>).
        </p>
        <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
          <CodeBlock>{`function useConfig() {
  const context = useContext(ConfigContext);
  if (!context) {
    throw new Error(
      "useConfig() se usó afuera de <ConfigProvider>"
    );
  }
  return context;
}`}</CodeBlock>
          <div className="flex flex-col items-start gap-3">
            <button
              onClick={() => setMostrarSinProvider((v) => !v)}
              className="rounded-lg bg-amber-500 px-3 py-2 text-sm font-semibold text-white hover:bg-amber-600"
            >
              {mostrarSinProvider ? "Sacarlo" : "Dibujar un <Tarjeta /> AFUERA del Provider"}
            </button>
            {mostrarSinProvider && (
              <AtrapaErrores>
                <Tarjeta nombre="Remera Vice City" precio="$ 15.000" />
              </AtrapaErrores>
            )}
            <p className="text-xs text-zinc-500">
              En la consola del navegador vas a ver el error en rojo: es a propósito.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── La mini tienda: ningún componente recibe el tema ni el idioma por props ───

function MiniTienda() {
  const { tema } = useConfig();
  const oscuro = tema === "oscuro";
  return (
    <div
      className={`flex flex-col gap-3 rounded-xl border p-4 transition-colors ${
        oscuro ? "border-zinc-700 bg-zinc-900 text-zinc-100" : "border-zinc-200 bg-zinc-50 text-zinc-900"
      }`}
    >
      <Encabezado />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Tarjeta nombre="Remera Vice City" precio="$ 15.000" />
        <Tarjeta nombre="Pack de Stickers Retro" precio="$ 3.200" />
      </div>
      <Pie />
    </div>
  );
}

function Encabezado() {
  const { idioma } = useConfig();
  return <p className="text-lg font-bold">🌴 {textos[idioma].hola}</p>;
}

function Tarjeta({ nombre, precio }: { nombre: string; precio: string }) {
  const { tema, idioma } = useConfig();
  const oscuro = tema === "oscuro";
  return (
    <div className={`rounded-lg p-3 ${oscuro ? "bg-zinc-800" : "bg-white shadow-sm"}`}>
      <p className="font-semibold">{nombre}</p>
      <p className={`text-sm ${oscuro ? "text-zinc-400" : "text-zinc-500"}`}>{precio}</p>
      <button
        className={`mt-2 w-full rounded-md px-3 py-1.5 text-sm font-semibold ${
          oscuro ? "bg-pink-500 text-zinc-950" : "bg-pink-600 text-white"
        }`}
      >
        {textos[idioma].agregar}
      </button>
    </div>
  );
}

function Pie() {
  // El pie no usa el contexto: solo dibuja a BotonesConfig, que sí lo usa
  return (
    <div className="border-t border-current/10 pt-3">
      <BotonesConfig />
    </div>
  );
}

function BotonesConfig() {
  const { tema, idioma, cambiarTema, cambiarIdioma } = useConfig();
  return (
    <div className="flex flex-wrap gap-2 text-sm">
      <button onClick={cambiarTema} className="rounded-md border border-current/30 px-3 py-1.5 hover:bg-current/10">
        {tema === "claro" ? "🌙" : "☀️"} {textos[idioma].tema}
      </button>
      <button onClick={cambiarIdioma} className="rounded-md border border-current/30 px-3 py-1.5 hover:bg-current/10">
        {textos[idioma].idioma}
      </button>
    </div>
  );
}

// Una tarjetita para cada paso
function Paso({
  numero,
  titulo,
  descripcion,
  children,
}: {
  numero: number;
  titulo: string;
  descripcion: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-zinc-200 p-4">
      <p className="flex items-center gap-2 font-bold">
        <span className="flex size-7 items-center justify-center rounded-full bg-pink-600 text-sm text-white">
          {numero}
        </span>
        {titulo}
      </p>
      <p className="text-sm text-zinc-600">{descripcion}</p>
      {children}
    </div>
  );
}

// "Error Boundary": atrapa el error de un hijo y muestra un cartel en vez de romper toda la página.
// (Es el mismo mecanismo que usa el archivo error.tsx de Next.js. Todavía se escribe como clase.)
class AtrapaErrores extends Component<{ children: ReactNode }, { mensaje: string | null }> {
  state = { mensaje: null as string | null };

  static getDerivedStateFromError(error: Error) {
    return { mensaje: error.message };
  }

  render() {
    if (this.state.mensaje) {
      return (
        <p className="w-full rounded-lg bg-red-50 px-3 py-2 font-mono text-xs text-red-700">
          💥 Error: {this.state.mensaje}
        </p>
      );
    }
    return this.props.children;
  }
}
