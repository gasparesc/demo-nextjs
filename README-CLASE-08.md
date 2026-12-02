# Clase 8 · Estado global en React y Next.js

Hasta la clase 7, cada componente guardaba sus propias cosas con `useState`. Hoy vemos cómo **compartir información entre componentes lejanos**, como el numerito del carrito en la Navbar y el botón «Agregar al carrito» de una tarjeta. Vamos de menor a mayor complejidad: **Context API** (viene con React), **Redux Toolkit** y **Zustand**.

Y hay una novedad en la tienda: **el carrito ahora funciona de verdad**. Andá a [Productos](http://localhost:3000/products), agregá algo y mirá la Navbar.

## Antes de empezar

Esta clase suma **3 librerías nuevas** (para las secciones 6 y 7). Si bajaste los cambios del repo, instalalas:

```bash
npm install
npm run dev
```

> 🔁 Si ya tenías `npm run dev` corriendo, frenalo (`Ctrl+C`) y volvé a levantarlo después del `npm install`.

Abrí [http://localhost:3000/estado-global](http://localhost:3000/estado-global) (también está en la Navbar como **Estado global**). Es un laboratorio con **una sección por tema** y un índice arriba. Abajo de cada sección, en gris, te dice **en qué archivo está el código**.

> 💡 Para que entre todo, **Catálogo** y **Dashboard** ya no están en la Navbar. Siguen funcionando: los links están en la tabla de la página de inicio.

## Qué hay de nuevo en el proyecto

```
context/
└── CartContext.tsx             → El carrito GLOBAL de la tienda, con Context API (la práctica terminada)
store/
└── useCartStore.ts             → El mismo carrito, con Zustand (el bonus de la práctica)

app/
├── layout.tsx                  → (actualizado) envuelve toda la app con <CartProvider>
├── cart/page.tsx               → (actualizado) /cart ahora muestra lo que agregaste
└── estado-global/
    ├── page.tsx                → /estado-global · el laboratorio (una sección por tema)
    └── practica/               → /estado-global/practica · el PUNTO DE PARTIDA de la práctica
        ├── layout.tsx          → El encabezado con el contador (acá va el Provider)
        ├── page.tsx            → Los productos
        ├── BotonAgregar.tsx    → Un botón que todavía no hace nada
        └── ContadorCarrito.tsx → Un contador que siempre dice 0

components/
├── AddToCartButton.tsx         → (actualizado) ahora agrega al carrito con useCart()
├── Navbar.tsx                  → (actualizado) el numerito del carrito
├── CartView.tsx                → La lista de /cart: total, quitar y vaciar
└── estado-global/              → Una demo por tema
    ├── PropDrillingDemo.tsx    → El pasamanos de props vs Context
    ├── GlobalOrLocalDemo.tsx   → ¿Qué va en el estado global?
    ├── ContextStepsDemo.tsx    → Context en 3 pasos (tema e idioma)
    ├── ProviderTrickDemo.tsx   → El truco del Provider en Next.js
    ├── ClientShell.tsx         → Un Client Component que recibe children
    ├── ContextLimitsDemo.tsx   → Re-renders en cadena y Provider Hell
    ├── ReduxDemo.tsx           → Redux Toolkit: dispatch, reducer y store
    ├── redux/                  → El slice (createSlice) y el store (configureStore)
    ├── ZustandDemo.tsx         → Zustand: sin Provider y con suscripción selectiva
    ├── useTiendaStore.ts       → El store de Zustand de la sección 7
    ├── ComparisonDemo.tsx      → La tabla comparativa
    ├── WidgetCard.tsx          → Las tarjetitas de las secciones 5 y 7
    └── useRenderFlash.tsx      → Ilumina las cajas que se vuelven a dibujar (herramienta de la clase)

package.json                    → (actualizado) zustand, @reduxjs/toolkit y react-redux
```

> 🟠 **Las cajas naranjas.** En las secciones 1, 5 y 7, cada caja que se **vuelve a dibujar** (re-render) hace un destello naranja y suma 1 a su contador `re-renders`. Con el botón **↺ Contadores a 0** los ponés en cero. No hace falta entender cómo funciona por dentro: es una herramienta para *ver* lo que pasa.

---

## 1. El problema: prop drilling (el pasamanos de props)

**Dónde:** [/estado-global#seccion-1](http://localhost:3000/estado-global#seccion-1). **Código:** [components/estado-global/PropDrillingDemo.tsx](components/estado-global/PropDrillingDemo.tsx).

¿Cómo harías, con lo que ya sabés, para que al tocar «Comprar» en una tarjeta suba el numerito de la Navbar? La Navbar y el botón están en ramas distintas del árbol: el estado tiene que vivir en su **pariente en común** (`<App>`) y bajar por props a través de todos los del medio.

```
<App>               ← acá vive el useState del carrito
├── <Navbar>        ← recibe count
└── <Layout>        ✗ no lo usa, solo lo pasa
    └── <ProductList>   ✗ no lo usa, solo lo pasa
        └── <ProductCard>   ✗ no lo usa, solo lo pasa
            └── <BuyButton> ✓ ¡por fin alguien lo usa!
```

Pasar props por componentes intermedios que no las necesitan se llama **prop drilling**. El código queda frágil, difícil de leer y molesto de mantener.

1. Con **1. Pasando props**, tocá **Comprar**: sube el numerito. Mirá los destellos: se vuelven a dibujar **todas** las cajas, incluso las grises (los «pasamanos»).
2. Cambiá a **2. Con Context** y tocá **Comprar** de nuevo: ahora solo se iluminan la Navbar y los botones. `Layout`, `ProductList` y `ProductCard` no reciben nada y se quedan en 0.

> 🍿 Es como pasarle una botella de agua a alguien de la última fila del cine: tenés que pasársela de mano en mano a 6 personas del medio que ni siquiera tienen sed.

## 2. ¿Qué es el estado global y qué va ahí?

**Dónde:** [/estado-global#seccion-2](http://localhost:3000/estado-global#seccion-2). **Código:** [components/estado-global/GlobalOrLocalDemo.tsx](components/estado-global/GlobalOrLocalDemo.tsx).

El estado global es un espacio **compartido** al que cualquier componente accede sin pasar props. Regla de oro: **¡no metas TODO ahí!**

| ✅ SÍ va en el estado global | 🚫 NO: dejalo en estado local (o en el servidor) |
|---|---|
| Carrito de compras | Lo que escribís en un input |
| Usuario logueado | Si un modal está abierto o cerrado |
| Tema claro / oscuro | Si un menú desplegable está abierto |
| Idioma | Los datos que vienen del servidor (los pide un Server Component) |

1. Pensá dónde guardarías cada caso y tocá las tarjetas para ver la respuesta.
2. Hacé el **experimento** de abajo de todo: escribí algo en el input, agregá la remera un par de veces, andá a **Productos** con la Navbar y volvé. El texto **se perdió** (era estado local); el carrito **sigue ahí** (vive en el layout, que no se desarma al navegar).
3. Ahora recargá con F5: se pierden **los dos**. El estado global vive en la memoria del navegador, no en una base de datos.

> 🧊 El estado global es la **heladera** de tu casa: la leche y la comida que usa toda la familia. El estado local es tu **mesita de luz**: tus anteojos y tu cargador, que nadie más necesita.

## 3. Opción 1 (nativa): Context API en 3 pasos ⭐

**Dónde:** [/estado-global#seccion-3](http://localhost:3000/estado-global#seccion-3). **Código:** [components/estado-global/ContextStepsDemo.tsx](components/estado-global/ContextStepsDemo.tsx).

Viene incluido en React: **cero librerías para instalar**.

```tsx
// 1. CREAR el contexto
const ConfigContext = createContext(null);

// 2. PROVEER: guarda el estado (un useState de siempre) y lo transmite a todo lo que envuelve
function ConfigProvider({ children }) {
  const [tema, setTema] = useState("claro");
  const cambiarTema = () => setTema(tema === "claro" ? "oscuro" : "claro");

  return (
    <ConfigContext.Provider value={{ tema, cambiarTema }}>
      {children}
    </ConfigContext.Provider>
  );
}

// 3. CONSUMIR: mejor con un custom hook, para no importar useContext en cada archivo
function useConfig() {
  return useContext(ConfigContext);
}

// En cualquier componente de adentro, a cualquier profundidad:
const { tema, cambiarTema } = useConfig();
```

1. En la mini tienda, tocá **Cambiar tema** y **English**. Están en el pie, en el fondo del árbol, y cambian el encabezado, las tarjetas y los botones. Ninguno recibió una sola prop.
2. Tocá **Dibujar un `<Tarjeta />` AFUERA del Provider**: la tarjeta intenta usar el contexto donde no hay señal, y nuestro custom hook tira un error claro que dice qué pasó. (En la consola del navegador vas a ver el error en rojo: es a propósito.)

> 📶 Context API es como el **Wi-Fi de tu casa**: instalás el módem (Provider) en la entrada y cualquier celular de cualquier habitación se conecta directo, sin tirar cables (props) por los pasillos.

## 4. Context API en Next.js App Router: el truco del Provider ⭐

**Dónde:** [/estado-global#seccion-4](http://localhost:3000/estado-global#seccion-4). **Código:** [context/CartContext.tsx](context/CartContext.tsx) y [app/layout.tsx](app/layout.tsx).

Como el Provider usa `useState` y `createContext`, **tiene que ser un Client Component** (`"use client"`). El patrón estándar: un archivo `CartContext.tsx` con `"use client"` y lo usamos dentro del layout raíz.

```tsx
// app/layout.tsx  (Server Component)
import { CartProvider } from "@/context/CartContext";

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <CartProvider>
          <Navbar />
          <main>{children}</main>
        </CartProvider>
      </body>
    </html>
  );
}
```

**La duda clásica:** si envuelvo `app/layout.tsx` con `<CartProvider>`, ¿toda mi app se vuelve Client Component? **¡No!** Todo lo que pasa por `{children}` sigue ejecutándose en el servidor. El límite del cliente aplica a lo que **importás** dentro de un archivo `"use client"`, no a lo que le pasás por la prop `children`.

1. Mirá el árbol de colores: `ProductsPage` y `ProductCard` están **adentro** de `CartProvider` y siguen siendo Server Components.
2. En **la prueba**, la caja verde (Server Component) está adentro de la celeste (Client Component) y muestra la versión de **Node.js**, algo que solo existe en el servidor.
3. Tocá **Re-renderizar este componente** varias veces: la caja celeste se vuelve a dibujar, pero la hora de la verde **no cambia**. El navegador nunca ejecuta ese código: solo muestra lo que mandó el servidor.

> 📦 Pensá en el Provider como una **caja transparente** que envuelve a tus páginas. Que la caja sea de cliente no transforma lo que metiste adentro: tus páginas siguen cocinándose en el servidor.

## 5. El límite de Context API: ¿por qué existen librerías?

**Dónde:** [/estado-global#seccion-5](http://localhost:3000/estado-global#seccion-5). **Código:** [components/estado-global/ContextLimitsDemo.tsx](components/estado-global/ContextLimitsDemo.tsx).

Context API es genial para datos que **cambian poco** (tema, idioma, usuario). Pero cuando la app crece y el estado cambia todo el tiempo, aparecen 2 problemas:

- **Re-renders en cadena:** si cambia un valor del contexto, **todos** los componentes que lo usan se vuelven a dibujar, aunque usen otro dato.
- **Provider Hell:** si lo separás en un contexto por dato para evitarlo, terminás con 6 Providers anidados uno adentro del otro en el layout.

1. Tocá **+1 al carrito**: solo `<IconoCarrito />` muestra ese dato, pero se iluminan **los 4** que usan el contexto. `<Banner />` no lo usa, y no se entera.
2. Prendé el **📱 Modo WhatsApp** (un cambio cada medio segundo): todos se iluminan sin parar.

No hay que demonizar a Context: para el **70% de las apps chicas y medianas** alcanza y sobra. (El carrito de esta tienda está hecho con Context.) Para apps más grandes aparecen las librerías dedicadas.

> 📱 Context API es como un **grupo de WhatsApp** de toda la oficina: si solo avisan feriados (tema, idioma), anda bárbaro. Si mandan mensajes cada 2 segundos, le suena el celular a todo el mundo aunque no sea para ellos.

## 6. Opción 2 (el estándar corporativo): Redux Toolkit

**Dónde:** [/estado-global#seccion-6](http://localhost:3000/estado-global#seccion-6). **Código:** [components/estado-global/ReduxDemo.tsx](components/estado-global/ReduxDemo.tsx) y la carpeta [components/estado-global/redux/](components/estado-global/redux/carritoSlice.ts).

Fue el rey del estado global en React durante años. Hoy se usa su versión moderna: **Redux Toolkit (RTK)**. Nunca uses el Redux «viejo» de 2017. Su flujo es estricto y siempre igual:

```
UI → dispatch(acción) → Reducer / Slice → Store → vuelve a la UI
```

```tsx
// El slice: el estado inicial y los reducers (las funciones que calculan el estado nuevo)
export const carritoSlice = createSlice({
  name: "carrito",
  initialState: { items: [] },
  reducers: {
    agregar: (state, action) => {
      state.items.push(action.payload);
    },
  },
});

// En un componente (adentro de <Provider store={store}>)
const dispatch = useDispatch();
dispatch(agregar(producto)); // disparar una acción

const cantidad = useSelector((state) => state.carrito.items.length); // leer un dato
```

1. Tocá los productos y los botones `dispatch(...)`: los 4 pasos del flujo se iluminan uno detrás del otro.
2. Mirá el **libro de auditoría**: cada acción que llegó al store, con su `type` (`"carrito/agregar"` = el `name` del slice + el nombre del reducer) y su `payload` (lo que le pasaste).

| 👍 Ventajas | 👎 Desventaja |
|---|---|
| Flujo estricto y predecible. Las **Redux DevTools** (una extensión del navegador) muestran cada acción y el estado antes y después. Muy ordenado para equipos grandes. | Más configuración inicial (*boilerplate*): slice, store, Provider y hooks. |

> 💼 En entrevistas y en empresas grandes (bancos, fintechs, apps que tienen años) te van a preguntar por Redux: sabé cómo funcionan el **store**, las **acciones** y los **slices**.

> 🏦 Redux es como un **banco súper estricto**: para cambiar tu saldo no podés meter la mano en la caja. Llenás una orden formal (acción), se la das al cajero (reducer) y recién ahí se actualiza tu cuenta (store), quedando todo auditado.

## 7. Opción 3 (el favorito actual): Zustand ⭐

**Dónde:** [/estado-global#seccion-7](http://localhost:3000/estado-global#seccion-7). **Código:** [store/useCartStore.ts](store/useCartStore.ts) y [components/estado-global/ZustandDemo.tsx](components/estado-global/ZustandDemo.tsx).

La librería que más creció en React y Next.js en los últimos años. Un store completo entra en 10 líneas:

```ts
import { create } from "zustand";

export const useCartStore = create((set) => ({
  items: [],
  addItem: (item) => set((state) => ({ items: [...state.items, item] })),
}));

// En cualquier componente (con "use client"), sin Provider:
const cantidad = useCartStore((state) => state.items.length);
```

- **Código mínimo:** no hay `createContext`, ni Provider, ni custom hook aparte. `create()` ya te devuelve el hook.
- **No necesita envolver la app** en un `<Provider>`.
- **Suscripción selectiva:** cada componente se vuelve a dibujar **solo** si cambia el dato exacto que pidió.

1. En la **Parte 1**, agregá productos: el ícono de arriba y el resumen de abajo se actualizan, y en ese archivo no hay ningún Provider. (Es un carrito aparte del de la Navbar, para comparar.)
2. En la **Parte 2** están **los mismos widgets de la sección 5**. Tocá **+1 al carrito**: ahora se ilumina **solo** `<IconoCarrito />`. Prendé el **Modo WhatsApp** y compará con la sección 5.

> ⚠️ Pedí **de a un dato**, con un selector: `useTiendaStore((state) => state.usuario)`. Si escribís `useTiendaStore()` sin nada, te trae todo el store y te volvés a dibujar con cualquier cambio, igual que con Context.

> 💳 Si Context es un grupo de WhatsApp ruidoso y Redux es un banco con formularios, Zustand es una **billetera virtual**: hacés la transferencia en 2 toques y solo te llegan las notificaciones de tus propios movimientos.

## 8. Comparativa final: ¿cuál elijo en mi proyecto?

**Dónde:** [/estado-global#seccion-8](http://localhost:3000/estado-global#seccion-8). **Código:** [components/estado-global/ComparisonDemo.tsx](components/estado-global/ComparisonDemo.tsx).

| | Context API (nativo) | Zustand (moderno) | Redux Toolkit (enterprise) |
|---|---|---|---|
| ¿Hay que instalarlo? | No | Sí (~1 KB) | Sí |
| Curva de aprendizaje | Baja | Muy baja | Media / alta |
| ¿Necesita Provider? | Sí | **No** | Sí |
| Ideal para… | Tema, idioma, usuario logueado, apps chicas | El 90% de las apps modernas: carrito, filtros, UI compleja | Equipos grandes y proyectos corporativos complejos |

> 🎯 **Criterio profesional:** elegí la herramienta **más simple** que resuelva tu problema **de hoy**.

---

## 🧩 Práctica: un carrito de compras global

Esta práctica no está en `/estado-global`: se abre aparte.

**Punto de partida:** [/estado-global/practica](http://localhost:3000/estado-global/practica) → la carpeta [app/estado-global/practica/](app/estado-global/practica/page.tsx).
**Versión terminada:** ¡la tienda de verdad! Andá a [/products](http://localhost:3000/products), agregá algo y mirá la Navbar. El código está en [context/CartContext.tsx](context/CartContext.tsx), [app/layout.tsx](app/layout.tsx), [components/AddToCartButton.tsx](components/AddToCartButton.tsx) y [components/Navbar.tsx](components/Navbar.tsx).

El punto de partida es una tienda chiquita: el botón **Agregar** no hace nada (solo escribe en la consola) y el contador de arriba siempre dice 0. El contador está en el **layout** y los botones en la **página**: no hay forma fácil de pasarles props. Seguí los pasos **en orden** y guardá después de cada uno:

**1. Creá el contexto.** Hacé un archivo nuevo **al lado** de los otros, `app/estado-global/practica/CarritoContext.tsx`, con esto:

```tsx
"use client";

import { createContext, useContext, useState } from "react";
import type { Product } from "@/lib/products";

// Lo que el carrito "transmite" a los componentes
type CarritoContextValue = {
  items: Product[];
  agregarAlCarrito: (producto: Product) => void;
};

// 1. CREAR
const CarritoContext = createContext<CarritoContextValue | null>(null);

// 2. PROVEER
export function CarritoProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<Product[]>([]);

  function agregarAlCarrito(producto: Product) {
    // Con (prev) => usamos SIEMPRE el carrito más nuevo, aunque toquen varios botones muy rápido
    setItems((prev) => [...prev, producto]);
  }

  return (
    <CarritoContext.Provider value={{ items, agregarAlCarrito }}>
      {children}
    </CarritoContext.Provider>
  );
}

// 3. CONSUMIR (nuestro custom hook)
export function useCarrito() {
  const context = useContext(CarritoContext);
  if (!context) {
    throw new Error("useCarrito() se usó afuera de <CarritoProvider>");
  }
  return context;
}
```

> ¿Para qué es `CarritoContextValue`? TypeScript necesita saber qué hay adentro del contexto. Sin ese tipo, más adelante `useCarrito()` no sabría que existen `items` y `agregarAlCarrito`.

**2. Envolvé con el Provider.** En [layout.tsx](app/estado-global/practica/layout.tsx), importalo y envolvé **todo** lo que devuelve el layout. Tienen que quedar adentro el encabezado (con el contador) **y** el `{children}` (con los botones):

```tsx
import { CarritoProvider } from "./CarritoContext";

export default function PracticaLayout({ children }: { children: React.ReactNode }) {
  return (
    <CarritoProvider>
      <div className="flex flex-col gap-6">
        <header className="...">
          <span className="font-bold">🌴 Mi tienda de práctica</span>
          <ContadorCarrito />
        </header>

        {children}
      </div>
    </CarritoProvider>
  );
}
```

> ¿Por qué en este layout y no en `app/layout.tsx`, como en la slide? Porque `app/layout.tsx` ya tiene el carrito terminado de la tienda. Un Provider puede envolver toda la app **o una sección**: es exactamente lo mismo.

**3. Conectá el botón.** En [BotonAgregar.tsx](app/estado-global/practica/BotonAgregar.tsx):

```tsx
import { useCarrito } from "./CarritoContext";

export default function BotonAgregar({ producto }: { producto: Product }) {
  const { agregarAlCarrito } = useCarrito();

  function handleClick() {
    agregarAlCarrito(producto);
  }
  // ...el return queda igual
}
```

Todavía no vas a ver cambios en pantalla: el carrito se llena, pero nadie lo muestra.

**4. Mostrá la cantidad.** En [ContadorCarrito.tsx](app/estado-global/practica/ContadorCarrito.tsx):

```tsx
import { useCarrito } from "./CarritoContext";

export default function ContadorCarrito() {
  const { items } = useCarrito();
  const cantidad = items.length;
  // ...el return queda igual
}
```

¡Listo! Tocá **Agregar** y el contador del encabezado sube. Fijate que [page.tsx](app/estado-global/practica/page.tsx) sigue siendo un Server Component: no lo tocaste.

**5. (Bonus) El mismo carrito con Zustand, sin Provider.** En este proyecto Zustand ya está instalado (en uno tuyo: `npm install zustand`). Creá `app/estado-global/practica/useCarritoStore.ts`:

```ts
import { create } from "zustand";
import type { Product } from "@/lib/products";

type CarritoStore = {
  items: Product[];
  agregarAlCarrito: (producto: Product) => void;
};

export const useCarritoStore = create<CarritoStore>((set) => ({
  items: [],
  agregarAlCarrito: (producto) => set((state) => ({ items: [...state.items, producto] })),
}));
```

Ahora cambiá los dos componentes para que usen el store en vez del contexto:

```tsx
// BotonAgregar.tsx
import { useCarritoStore } from "./useCarritoStore";
const agregarAlCarrito = useCarritoStore((state) => state.agregarAlCarrito);

// ContadorCarrito.tsx
import { useCarritoStore } from "./useCarritoStore";
const cantidad = useCarritoStore((state) => state.items.length);
```

Y sacá el `<CarritoProvider>` del layout: **ya no hace falta**. Sigue funcionando igual. Compará las líneas de `useCarritoStore.ts` con las de `CarritoContext.tsx`. 😎

---

## Errores que te podés cruzar

| Error | Qué pasa y cómo arreglarlo |
|---|---|
| `useCarrito() se usó afuera de <CarritoProvider>` | Un componente usa el contexto pero no está adentro del Provider. Revisá el paso 2: el `<CarritoProvider>` tiene que envolver al encabezado **y** al `{children}`. |
| `You're importing a module that depends on createContext into a React Server Component module` | Te falta `"use client"` arriba de todo en `CarritoContext.tsx`. Sin eso, Next.js lo trata como Server Component, y ahí no existen `createContext` ni `useState`. |
| `Property 'agregarAlCarrito' does not exist on type...` | Le falta el tipo al contexto. Revisá que `createContext<CarritoContextValue \| null>(null)` tenga el tipo entre `< >`. |
| El botón suma pero el contador sigue en 0 | El contador quedó afuera del Provider, o hay **dos** `<CarritoProvider>` (cada uno con su propio carrito). Tiene que haber uno solo, envolviendo a los dos. |
| `Module not found: Can't resolve 'zustand'` (o `'@reduxjs/toolkit'`) | Te faltan las librerías nuevas. Corré `npm install` y reiniciá `npm run dev`. |
| `could not find react-redux context value` | Usaste `useSelector` o `useDispatch` afuera del `<Provider store={...}>` de Redux. |
| El carrito se vacía al recargar la página | Es correcto: el estado global vive en la memoria del navegador. Para que sobreviva a un F5 hay que guardarlo en otro lado (`localStorage`, una base de datos…). |
| Un componente con Zustand se vuelve a dibujar con cualquier cambio | Lo usaste sin selector: `useStore()`. Pedí solo lo que necesitás: `useStore((state) => state.dato)`. |
