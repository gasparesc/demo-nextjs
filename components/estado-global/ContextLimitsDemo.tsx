// components/estado-global/ContextLimitsDemo.tsx
//
// Sección 5 · El límite de Context API: ¿por qué existen librerías?
//
// Problema 1 · RE-RENDERS EN CADENA.
//   Un solo contexto guarda 4 datos: usuario, tema, idioma y carrito.
//   Cada widget lee UN solo dato… pero cuando cambia CUALQUIERA de los 4, React vuelve a dibujar
//   a TODOS los que usan el contexto. Context no sabe qué parte del value usa cada uno.
//
// Problema 2 · "PROVIDER HELL".
//   La solución "dentro de Context" es separar en varios contextos (uno por dato)… y terminás
//   con 5 o 6 Providers anidados uno adentro del otro en el layout.
//
// En la sección 7 vas a ver EXACTAMENTE estos mismos widgets con Zustand. Compará los contadores.

"use client";

import { createContext, useContext, useEffect, useState } from "react";
import CodeBlock from "@/components/estilos/CodeBlock";
import WidgetCard from "@/components/estado-global/WidgetCard";
import { ResetRendersButton, useRenderFlash } from "@/components/estado-global/useRenderFlash";

type Tema = "claro" | "oscuro";
type Idioma = "es" | "en";

type TiendaContextValue = {
  usuario: string;
  tema: Tema;
  idioma: Idioma;
  carrito: number;
  cambiarUsuario: () => void;
  cambiarTema: () => void;
  cambiarIdioma: () => void;
  sumarAlCarrito: () => void;
  modoMensajes: boolean;
  setModoMensajes: (v: boolean) => void;
};

// UN solo contexto con todo adentro
const TiendaContext = createContext<TiendaContextValue | null>(null);

const usuarios = ["Lucia", "Jason", "Tommy"];

function TiendaProvider({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState(usuarios[0]);
  const [tema, setTema] = useState<Tema>("claro");
  const [idioma, setIdioma] = useState<Idioma>("es");
  const [carrito, setCarrito] = useState(0);
  const [modoMensajes, setModoMensajes] = useState(false);

  // "Modo WhatsApp": suma 1 al carrito cada medio segundo, mientras esté prendido
  useEffect(() => {
    if (!modoMensajes) return;
    const id = setInterval(() => setCarrito((c) => c + 1), 500);
    return () => clearInterval(id);
  }, [modoMensajes]);

  const value: TiendaContextValue = {
    usuario,
    tema,
    idioma,
    carrito,
    cambiarUsuario: () => setUsuario((u) => usuarios[(usuarios.indexOf(u) + 1) % usuarios.length]),
    cambiarTema: () => setTema((t) => (t === "claro" ? "oscuro" : "claro")),
    cambiarIdioma: () => setIdioma((i) => (i === "es" ? "en" : "es")),
    sumarAlCarrito: () => setCarrito((c) => c + 1),
    modoMensajes,
    setModoMensajes,
  };

  return <TiendaContext.Provider value={value}>{children}</TiendaContext.Provider>;
}

function useTienda() {
  const context = useContext(TiendaContext);
  if (!context) throw new Error("useTienda() se usó afuera de <TiendaProvider>");
  return context;
}

export default function ContextLimitsDemo() {
  return (
    <div className="flex flex-col gap-8">
      <TiendaProvider>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div className="flex flex-col gap-3">
            <Controles />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Saludo />
              <BotonTema />
              <Idioma />
              <IconoCarrito />
              <Banner />
            </div>
          </div>
          <div className="flex flex-col gap-3 text-sm">
            <ol className="list-decimal space-y-1 pl-5 text-zinc-600">
              <li>
                Tocá <strong>+1 al carrito</strong>. Solo <code>{"<IconoCarrito />"}</code> muestra ese dato… pero se
                iluminan <strong>los 4</strong> que usan el contexto.
              </li>
              <li>
                Probá con <strong>Cambiar tema</strong>: pasa lo mismo. ¡Hasta el saludo se vuelve a dibujar!
              </li>
              <li>
                <code>{"<Banner />"}</code> no usa el contexto: ese no se entera de nada.
              </li>
              <li>
                Prendé el <strong>modo WhatsApp</strong> 📱: un cambio cada medio segundo y todo el mundo se ilumina sin
                parar.
              </li>
            </ol>
            <CodeBlock>{`// Saludo solo usa "usuario"...
function Saludo() {
  const { usuario } = useTienda();
  return <p>Hola, {usuario}</p>;
}
// ...pero se vuelve a dibujar cuando cambia
// el carrito, el tema o el idioma, porque
// cambió el value del Provider.`}</CodeBlock>
            <p className="rounded-lg bg-amber-50 p-3 text-amber-900">
              📱 <strong>El grupo de WhatsApp de la oficina:</strong> si solo avisan feriados (tema, idioma), anda
              bárbaro. Si mandan mensajes cada 2 segundos, le suena el celular a todo el mundo aunque no sea para ellos.
            </p>
          </div>
        </div>
      </TiendaProvider>

      {/* Provider Hell */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <p className="font-semibold">Problema 2: el «Provider Hell» 🔥</p>
          <p className="text-sm text-zinc-600">
            ¿Y si separamos el contexto en uno por dato? Se arreglan los re-renders… pero el layout termina así:
          </p>
          <CodeBlock title="app/layout.tsx 😵">{`<AuthProvider>
  <ThemeProvider>
    <LangProvider>
      <CartProvider>
        <FavoritesProvider>
          <NotificationsProvider>
            {children}
          </NotificationsProvider>
        </FavoritesProvider>
      </CartProvider>
    </LangProvider>
  </ThemeProvider>
</AuthProvider>`}</CodeBlock>
        </div>
        <div className="flex flex-col gap-3 text-sm text-zinc-700">
          <p className="font-semibold">Entonces… ¿Context API es malo? ¡No!</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              Es genial para datos que <strong>cambian poco</strong>: tema, idioma, usuario logueado.
            </li>
            <li>
              Para el <strong>70% de las apps chicas y medianas</strong>, alcanza y sobra. El carrito de esta tienda
              está hecho con Context y anda perfecto.
            </li>
            <li>
              Cuando la app crece y el estado cambia <strong>todo el tiempo</strong>, aparecen las librerías dedicadas:{" "}
              <strong>Redux</strong> (sección 6) y <strong>Zustand</strong> (sección 7).
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

// ─── Los controles (también usan el contexto, pero no son parte de la comparación) ───

function Controles() {
  const { cambiarUsuario, cambiarTema, cambiarIdioma, sumarAlCarrito, modoMensajes, setModoMensajes } = useTienda();
  const boton = "rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium hover:bg-zinc-100 active:scale-95";
  return (
    <div className="flex flex-wrap gap-2">
      <button onClick={sumarAlCarrito} className={boton}>
        🛒 +1 al carrito
      </button>
      <button onClick={cambiarTema} className={boton}>
        🌙 Cambiar tema
      </button>
      <button onClick={cambiarIdioma} className={boton}>
        🌐 Cambiar idioma
      </button>
      <button onClick={cambiarUsuario} className={boton}>
        👤 Cambiar usuario
      </button>
      <button
        onClick={() => setModoMensajes(!modoMensajes)}
        className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${
          modoMensajes ? "bg-amber-500 text-white" : "bg-amber-100 text-amber-900 hover:bg-amber-200"
        }`}
      >
        📱 Modo WhatsApp: {modoMensajes ? "prendido" : "apagado"}
      </button>
      <ResetRendersButton />
    </div>
  );
}

// ─── Los widgets: cada uno lee UN dato del contexto ───

function Saludo() {
  const { boxRef, countRef } = useRenderFlash();
  const { usuario } = useTienda();
  return <WidgetCard boxRef={boxRef} countRef={countRef} titulo="<Saludo />" valor={`👋 Hola, ${usuario}`} lee="usuario" />;
}

function BotonTema() {
  const { boxRef, countRef } = useRenderFlash();
  const { tema } = useTienda();
  return <WidgetCard boxRef={boxRef} countRef={countRef} titulo="<BotonTema />" valor={tema === "claro" ? "☀️ claro" : "🌙 oscuro"} lee="tema" />;
}

function Idioma() {
  const { boxRef, countRef } = useRenderFlash();
  const { idioma } = useTienda();
  return <WidgetCard boxRef={boxRef} countRef={countRef} titulo="<Idioma />" valor={idioma === "es" ? "🌐 es" : "🌐 en"} lee="idioma" />;
}

function IconoCarrito() {
  const { boxRef, countRef } = useRenderFlash();
  const { carrito } = useTienda();
  return <WidgetCard boxRef={boxRef} countRef={countRef} titulo="<IconoCarrito />" valor={`🛒 ${carrito}`} lee="carrito" />;
}

// No usa el contexto: está adentro del Provider, pero no se conecta
function Banner() {
  const { boxRef, countRef } = useRenderFlash();
  return <WidgetCard boxRef={boxRef} countRef={countRef} titulo="<Banner />" valor="🌴 Ofertas" lee="nada" />;
}
