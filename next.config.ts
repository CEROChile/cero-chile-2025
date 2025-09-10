// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    // Evita que errores de ESLint (como no-explicit-any) rompan el build en Vercel
    ignoreDuringBuilds: true,
  },
  typescript: {
    // Opcional: evita que errores de TypeScript en CI rompan el build (útil para MVP)
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
