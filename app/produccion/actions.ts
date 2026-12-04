// app/produccion/actions.ts  →  las SERVER ACTIONS del laboratorio de la clase 10
//
// "use server": corren en el SERVIDOR, aunque las llame un botón de un Client Component.

"use server";

import { headers } from "next/headers";

// ─── Sección 1 · ¿Qué variables quedaron ADENTRO del JavaScript que bajó el navegador? ───────
// El navegador nos pasa la lista de archivos .js que descargó. Acá (en el servidor, que SÍ conoce
// los valores) los volvemos a pedir y buscamos adentro los dos valores del .env.local.
// Devolvemos solo CUÁNTOS archivos los contienen: el valor secreto nunca sale del servidor.
export async function buscarEnElJavaScript(rutas: string[]) {
  const publica = process.env.NEXT_PUBLIC_TIENDA_NOMBRE ?? "";
  const secreta = process.env.TIENDA_CLAVE_SECRETA ?? "";
  const host = (await headers()).get("host");

  // Por seguridad, solo aceptamos archivos de Next.js (/_next/...) de este mismo sitio
  const archivos = [...new Set(rutas)].filter((r) => r.startsWith("/_next/")).slice(0, 200);
  const protocolo = host?.startsWith("localhost") || host?.startsWith("127.0.0.1") ? "http" : "https";

  let conPublica = 0;
  let conSecreta = 0;
  let ejemplo = "";

  for (const ruta of archivos) {
    try {
      const codigo = await (await fetch(`${protocolo}://${host}${ruta}`)).text();
      if (publica && codigo.includes(publica)) {
        conPublica++;
        ejemplo ||= ruta;
      }
      if (secreta && codigo.includes(secreta)) conSecreta++;
    } catch {
      // si un archivo no se puede leer, lo salteamos
    }
  }

  return { revisados: archivos.length, conPublica, conSecreta, ejemplo };
}
