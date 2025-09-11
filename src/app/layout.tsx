// src/app/layout.tsx
import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CERO Chile",
  description: "Cursos CERO Chile",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <header className="border-b">
          <div className="max-w-6xl mx-auto p-4 flex items-center gap-6">
            <a href="/" className="font-semibold">CERO Chile</a>
            <nav className="text-sm flex gap-4">
              <a href="/cursos" className="underline">Cursos</a>
              <a href="/galeria" className="underline">Galería</a>
              <a href="/admin" className="underline">Admin</a>
              <a href="/login" className="underline">Login</a>
            </nav>
          </div>
        </header>

        <main className="max-w-6xl mx-auto p-6">{children}</main>

        <footer className="border-t mt-10">
          <div className="max-w-6xl mx-auto p-4 text-xs opacity-70">
            © {new Date().getFullYear()} CERO Chile
          </div>
        </footer>
      </body>
    </html>
  );
}
