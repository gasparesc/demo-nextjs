// app/backend/practica/login/actions.ts
//
// 🧩 PRÁCTICA (clase 9) · PARTE B: las Server Actions del login de práctica.
// "use server": corren en el SERVIDOR, que es el único que puede crear una cookie HttpOnly.
//
// Usuario de prueba: alumno@bootcamp.com / 123456
// (Los console.log de acá aparecen en la TERMINAL de `npm run dev`, no en el navegador.)

"use server";

// PASO 4 y PASO 6 · Importá lo que vas a usar:
// import { cookies } from "next/headers";
// import { redirect } from "next/navigation";

export async function iniciarSesion(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  // PASO 4 · Reemplazá este console.log por:
  //   1) Validar las credenciales:
  //        if (email !== "alumno@bootcamp.com" || password !== "123456") {
  //          redirect("/backend/practica/login?error=1");
  //        }
  //   2) Guardar la cookie HttpOnly:
  //        (await cookies()).set("sesion-practica", "token-de-prueba", {
  //          httpOnly: true,
  //          sameSite: "lax",
  //          path: "/",
  //          maxAge: 60 * 60, // 1 hora
  //        });
  //   3) Mandar al usuario a la zona privada:
  //        redirect("/backend/practica/privado");
  console.log("Todavía no inicio sesión:", { email, password });
}

export async function cerrarSesion() {
  // PASO 6 · Reemplazá este console.log por:
  //   (await cookies()).delete("sesion-practica");
  //   redirect("/backend/practica/login");
  console.log("Todavía no cierro sesión");
}
