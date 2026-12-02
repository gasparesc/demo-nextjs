// app/estado-global/page.tsx  →  URL: /estado-global
//
// Clase 8 · Estado global en React y Next.js.
// Esta página es un "laboratorio": una sección por cada tema de la clase, igual que /estilos,
// /fetching y /formularios. Cada demo es un componente aparte dentro de components/estado-global/.
//
// El recorrido va de menor a mayor complejidad:
//   el problema (prop drilling) → qué va en el estado global → Context API → Context en Next.js
//   → los límites de Context → Redux Toolkit → Zustand → cuál elijo.
//
// Y el carrito de la tienda (el numerito de la Navbar) ahora es global de verdad:
// mirá context/CartContext.tsx y app/layout.tsx.

import LabHeader from "@/components/LabHeader";
import DemoSection from "@/components/estilos/DemoSection";
import PropDrillingDemo from "@/components/estado-global/PropDrillingDemo";
import GlobalOrLocalDemo from "@/components/estado-global/GlobalOrLocalDemo";
import ContextStepsDemo from "@/components/estado-global/ContextStepsDemo";
import ProviderTrickDemo from "@/components/estado-global/ProviderTrickDemo";
import ContextLimitsDemo from "@/components/estado-global/ContextLimitsDemo";
import ReduxDemo from "@/components/estado-global/ReduxDemo";
import ZustandDemo from "@/components/estado-global/ZustandDemo";
import ComparisonDemo from "@/components/estado-global/ComparisonDemo";

// El índice de arriba: cada link salta a la sección con ese id (#seccion-1, #seccion-2...)
const index = [
  "Prop drilling",
  "¿Qué va en el estado global?",
  "Context API en 3 pasos",
  "Context en Next.js",
  "Los límites de Context",
  "Redux Toolkit",
  "Zustand",
  "¿Cuál elijo?",
];

export default function EstadoGlobalPage() {
  return (
    <div className="flex flex-col gap-8">
      <LabHeader
        eyebrow="Clase 8 · Estado global"
        title="Laboratorio de estado global 🌍"
        description="Hasta ahora cada componente guardaba sus propias cosas con useState. Hoy vemos cómo compartir información entre componentes LEJANOS, como el carrito de la Navbar y el botón de una tarjeta. Probá cada demo y abrí el archivo que se indica abajo."
        items={index}
      />

      <DemoSection
        number={1}
        title="El problema: prop drilling (el pasamanos de props)"
        file="components/estado-global/PropDrillingDemo.tsx"
        intro={
          <p>
            Hasta hoy usamos <code>useState</code> para estado <strong>local</strong>: vive dentro de un solo
            componente. ¿Y si el botón de una <code>{"<ProductCard />"}</code> tiene que actualizar el numerito de la{" "}
            <code>{"<Navbar />"}</code>? Con lo que sabemos, hay que subir el estado hasta arriba y bajarlo por props a
            través de componentes que no lo necesitan. Eso se llama <strong>prop drilling</strong>.
          </p>
        }
      >
        <PropDrillingDemo />
      </DemoSection>

      <DemoSection
        number={2}
        title="¿Qué es el estado global y qué va ahí?"
        file="components/estado-global/GlobalOrLocalDemo.tsx"
        intro={
          <p>
            El estado global es un espacio <strong>compartido</strong> al que cualquier componente accede sin pasar
            props. Regla de oro: <strong>¡no metas TODO ahí!</strong> Solo lo que comparten componentes lejanos.
          </p>
        }
      >
        <GlobalOrLocalDemo />
      </DemoSection>

      <DemoSection
        number={3}
        title="Opción 1 (nativa): Context API en 3 pasos"
        file="components/estado-global/ContextStepsDemo.tsx"
        intro={
          <p>
            Viene incluido en React: <strong>cero librerías</strong>. Funciona en 3 pasos: <strong>crear</strong> el
            contexto, <strong>proveerlo</strong> con un Provider y <strong>consumirlo</strong> desde cualquier hijo
            (mejor con un custom hook). Por adentro sigue siendo un <code>useState</code> de toda la vida.
          </p>
        }
      >
        <ContextStepsDemo />
      </DemoSection>

      <DemoSection
        number={4}
        title="Context API en Next.js App Router: el truco del Provider"
        file="components/estado-global/ProviderTrickDemo.tsx · context/CartContext.tsx · app/layout.tsx"
        intro={
          <p>
            Como el Provider usa <code>useState</code> y <code>createContext</code>, tiene que ser un Client Component
            (<code>&quot;use client&quot;</code>). La duda clásica: si envuelvo <code>app/layout.tsx</code> con él,
            ¿toda mi app se vuelve cliente? <strong>¡No!</strong>
          </p>
        }
      >
        <ProviderTrickDemo />
      </DemoSection>

      <DemoSection
        number={5}
        title="El límite de Context API: ¿por qué existen librerías?"
        file="components/estado-global/ContextLimitsDemo.tsx"
        intro={
          <p>
            Context es genial para datos que cambian poco. Pero cuando la app crece y el estado cambia todo el tiempo,
            aparecen dos problemas: los <strong>re-renders en cadena</strong> y el <strong>«Provider Hell»</strong>.
            Las cajas se iluminan de naranja cada vez que se vuelven a dibujar.
          </p>
        }
      >
        <ContextLimitsDemo />
      </DemoSection>

      <DemoSection
        number={6}
        title="Opción 2 (el estándar corporativo): Redux Toolkit"
        file="components/estado-global/ReduxDemo.tsx · components/estado-global/redux/"
        intro={
          <p>
            Históricamente, el rey del estado global en React. Tiene un flujo estricto y predecible: la UI dispara una{" "}
            <strong>acción</strong> (<code>dispatch</code>), un <strong>reducer</strong> calcula el estado nuevo y se
            actualiza el <strong>store</strong>. Hoy se usa su versión moderna: Redux Toolkit.
          </p>
        }
      >
        <ReduxDemo />
      </DemoSection>

      <DemoSection
        number={7}
        title="Opción 3 (el favorito actual): Zustand"
        file="components/estado-global/ZustandDemo.tsx · store/useCartStore.ts · components/estado-global/useTiendaStore.ts"
        intro={
          <p>
            La librería que más creció en React y Next.js en los últimos años: un store completo en 10 líneas,{" "}
            <strong>sin Provider</strong> y con <strong>suscripción selectiva</strong> (cada componente se vuelve a
            dibujar solo si cambia el dato exacto que pidió).
          </p>
        }
      >
        <ZustandDemo />
      </DemoSection>

      <DemoSection
        number={8}
        title="Comparativa final: ¿cuál elijo en mi proyecto?"
        file="components/estado-global/ComparisonDemo.tsx"
        intro={
          <p>
            No hay una herramienta «mejor»: hay una más adecuada para cada problema. Esta tabla te da una respuesta de
            nivel semi-senior para cuando te pregunten en una entrevista.
          </p>
        }
      >
        <ComparisonDemo />
      </DemoSection>
    </div>
  );
}
