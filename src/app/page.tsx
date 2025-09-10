// src/app/page.tsx
import { redirect } from "next/navigation";

export default function Home() {
  // Redirige la raíz a /cursos
  redirect("/cursos");
}
