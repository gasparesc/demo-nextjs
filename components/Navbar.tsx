// components/Navbar.tsx
//
// "use client" convierte a este componente en un Client Component.
// Lo necesitamos porque usamos usePathname(), un hook que solo funciona en el navegador,
// para saber en qué ruta estamos y resaltar el link activo.
//
// Clase 8 · El numerito rosa al lado de "Carrito" sale del carrito GLOBAL (useCart).
// La Navbar no recibe ninguna prop: se "conecta" directo al contexto, como un celular al Wi-Fi.

"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/context/CartContext";

// Catálogo (/catalogo) y Dashboard (/dashboard) ya no están en el menú para que entre todo,
// pero siguen funcionando: los links están en la tabla de la página de inicio.
const links = [
  { href: "/", label: "Inicio" },
  { href: "/products", label: "Productos" },
  { href: "/estilos", label: "Estilos" },
  { href: "/fetching", label: "Fetching" },
  { href: "/formularios", label: "Formularios" },
  { href: "/estado-global", label: "Estado global" },
  { href: "/backend", label: "Backend y auth" },
  { href: "/produccion", label: "Deploy" }, // Clase 10
  { href: "/cart", label: "Carrito" },
  // Clase 9 · "Ingresar" ahora lleva al login DE VERDAD (con cookie HttpOnly).
  // El login de la clase 4 (/login) sigue funcionando: está en la tabla de la página de inicio.
  { href: "/backend/ingresar", label: "Ingresar" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { totalItems } = useCart(); // ← estado global (clase 8)

  // Un link está activo si la URL actual es igual o "cuelga" de él.
  // Si cuelga de dos (/backend y /backend/ingresar), gana el más largo: el más específico.
  const coincide = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
  const activo = links
    .filter((link) => coincide(link.href))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;
  const isActive = (href: string) => href === activo;

  return (
    <header className="border-b border-zinc-200 bg-white">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-bold">
          {/* La imagen está en la carpeta /public, por eso la ruta empieza con "/" */}
          <Image src="/logo.svg" alt="Logo de Leonida Store" width={32} height={32} />
          Leonida Store
        </Link>

        <ul className="flex flex-wrap gap-1">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={`inline-flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  isActive(link.href)
                    ? "bg-pink-100 text-pink-700"
                    : "text-zinc-600 hover:bg-zinc-100"
                }`}
              >
                {link.label}
                {/* El badge solo aparece en "Carrito", y solo si hay algo adentro */}
                {link.href === "/cart" && totalItems > 0 && (
                  <span className="ml-1.5 rounded-full bg-pink-600 px-1.5 py-0.5 text-xs font-bold leading-none text-white">
                    {totalItems}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
