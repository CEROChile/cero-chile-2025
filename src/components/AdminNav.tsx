"use client";
import Link from "next/link";
export default function AdminNav() {
  return (
    <nav className="flex gap-3 border-b p-3 text-sm">
      <Link href="/admin">Dashboard</Link>
      <Link href="/admin/cursos">Cursos</Link>
      <Link href="/admin/inscritos">Inscritos</Link>
      <Link href="/admin/galeria">Galería</Link>
      <Link href="/admin/mensajes">Campañas</Link>
    </nav>
  );
}
