// app/produccion/page.tsx  →  URL: /produccion
//
// Clase 10 · Variables de entorno, optimización y deploy a producción (la clase de cierre).
// Esta página es un "laboratorio": una sección por cada tema de la clase, igual que /estilos,
// /fetching, /formularios, /estado-global y /backend. Cada demo es un componente aparte dentro
// de components/produccion/.
//
// El recorrido:
//   sacar los secretos del código (.env) → optimizar imágenes y fuentes → SEO, loading/error y
//   lazy loading → probar el build → deployar en Vercel → conectar front y back en producción →
//   usar la IA con criterio.
//
// La práctica (de localhost a producción) está en /produccion/practica y la versión terminada,
// en /produccion/vitrina.

import type { Metadata } from "next";
import Link from "next/link";
import LabHeader from "@/components/LabHeader";
import DemoSection from "@/components/estilos/DemoSection";
import EnvDemo from "@/components/produccion/EnvDemo";
import ImagenesDemo from "@/components/produccion/ImagenesDemo";
import SeoUxDemo from "@/components/produccion/SeoUxDemo";
import BuildDemo from "@/components/produccion/BuildDemo";
import VercelDemo from "@/components/produccion/VercelDemo";
import ChecklistDemo from "@/components/produccion/ChecklistDemo";
import IaDemo from "@/components/produccion/IaDemo";

// SEO (sección 3): así se ve esta página en Google y en WhatsApp.
// La pestaña dice "Producción y deploy | Leonida Store": el "| Leonida Store" lo agrega el
// template de app/layout.tsx.
export const metadata: Metadata = {
  title: "Producción y deploy",
  description: "Variables de entorno, imágenes optimizadas, SEO, build y deploy en Vercel: todo lo que falta para subir tu app a internet.",
  openGraph: {
    title: "Producción y deploy · Leonida Store",
    description: "De localhost a producción: .env, next/image, metadata, npm run build y Vercel.",
    images: ["/gta/hero-gta6.jpg"],
  },
};

// El índice de arriba: cada link salta a la sección con ese id (#seccion-1, #seccion-2...)
const index = [
  "Variables de entorno",
  "Imágenes y fuentes",
  "SEO, UX y lazy loading",
  "dev vs. build",
  "Deploy en Vercel",
  "Front + back en producción",
  "Programar con IA",
];

export default function ProduccionPage() {
  return (
    <div className="flex flex-col gap-8">
      <LabHeader
        eyebrow="Clase 10 · Variables de entorno, optimización y deploy"
        title="De localhost a producción 🚀"
        description="La tienda anda en tu compu. Hoy la preparamos para el mundo real: sacamos los secretos del código, la hacemos más rápida, revisamos que compile entera y la subimos a internet con Vercel. Probá cada demo y abrí el archivo que se indica abajo."
        items={index}
      />

      <div className="flex flex-col gap-3 rounded-2xl border border-pink-200 bg-pink-50 p-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-pink-950">
          🧩 <strong>Práctica final:</strong> una vitrina que anda en tu compu pero no está lista para producción. La
          pulís, corrés el build y la deployás.
        </p>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Link
            href="/produccion/practica"
            className="rounded-lg bg-pink-600 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-pink-700"
          >
            Ir a la práctica →
          </Link>
          <Link
            href="/produccion/vitrina"
            className="rounded-lg border border-pink-600 px-4 py-2 text-center text-sm font-semibold text-pink-700 hover:bg-white"
          >
            Ver la terminada
          </Link>
        </div>
      </div>

      <DemoSection
        number={1}
        title="Variables de entorno: adiós a los secretos en el código"
        file="components/produccion/EnvDemo.tsx · EnvNavegador.tsx · .env.example · lib/api.ts"
        intro={
          <p>
            En la clase 9 dejamos la dirección del backend escrita a mano en <code>lib/api.ts</code>. ¡Eso rompe en
            producción! Las direcciones y las claves van en <code>.env.local</code>, un archivo que <strong>no</strong> se
            sube a GitHub. Y Next.js tiene una regla clave: <strong>sin prefijo</strong>, solo el servidor;{" "}
            <strong>con NEXT_PUBLIC_</strong>, también el navegador.
          </p>
        }
      >
        <EnvDemo />
      </DemoSection>

      <DemoSection
        number={2}
        title="Lo que faltaba para producción (1/2): imágenes y fuentes"
        file="components/produccion/ImagenesDemo.tsx · next.config.ts · app/layout.tsx"
        intro={
          <p>
            Next.js trae componentes que hacen tu página mucho más rápida (Google lo mide con las{" "}
            <strong>Core Web Vitals</strong>): <code>&lt;Image /&gt;</code> para las fotos y <code>next/font</code> para
            las letras.
          </p>
        }
      >
        <ImagenesDemo />
      </DemoSection>

      <DemoSection
        number={3}
        title="Lo que faltaba para producción (2/2): SEO, UX y lazy loading"
        file="components/produccion/SeoUxDemo.tsx · SeoDemo.tsx · LazyDemo.tsx · app/products/[id]/page.tsx"
        intro={
          <p>
            Tres herramientas que ponen tu proyecto a años luz de uno básico: la <strong>Metadata API</strong> (cómo te
            ven Google y WhatsApp), <code>loading.tsx</code> y <code>error.tsx</code> (nunca una pantalla en blanco) y{" "}
            <code>next/dynamic</code> (no descargar lo que nadie abrió). Y al final, cómo medir si mejoró.
          </p>
        }
      >
        <SeoUxDemo />
      </DemoSection>

      <DemoSection
        number={4}
        title="Antes de subir: npm run dev vs. npm run build"
        file="components/produccion/BuildDemo.tsx · ErroresBuild.tsx"
        intro={
          <p>
            ¡Que funcione en <code>npm run dev</code> <strong>no garantiza</strong> que vaya a deployar! El build compila
            toda la app de una vez y es mucho más estricto.
          </p>
        }
      >
        <BuildDemo />
      </DemoSection>

      <DemoSection
        number={5}
        title="Deploy a producción en Vercel + GitHub (CI/CD)"
        file="components/produccion/VercelDemo.tsx · PipelineDeploy.tsx"
        intro={
          <p>
            Vercel es la plataforma del equipo que hace Next.js. Su plan <strong>Hobby es gratis</strong> e ideal para el
            portfolio. Lo conectás una vez con GitHub y después cada <code>git push</code> se publica solo.
          </p>
        }
      >
        <VercelDemo />
      </DemoSection>

      <DemoSection
        number={6}
        title="Conectando frontend y backend en producción (checklist)"
        file="components/produccion/ChecklistDemo.tsx"
        intro={
          <p>
            Si elegiste la arquitectura de <strong>backend externo</strong> (clase 9), en producción ya no existe{" "}
            <code>localhost</code>. Este checklist es el que más preguntas genera en los proyectos finales: probá qué pasa
            si te salteás un paso.
          </p>
        }
      >
        <ChecklistDemo />
      </DemoSection>

      <DemoSection
        number={7}
        title="Programar con IA: leer y entender antes de copiar"
        file="components/produccion/IaDemo.tsx"
        intro={
          <p>
            Cursor, Copilot, ChatGPT, Gemini, v0: la IA ya es parte del día a día, pero <strong>no reemplaza tu
            criterio</strong>. Puede inventar funciones, usar sintaxis vieja o meter agujeros de seguridad. El dueño del
            código sos vos.
          </p>
        }
      >
        <IaDemo />
      </DemoSection>
    </div>
  );
}
