// /middleware.ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { createMiddlewareClient } from '@supabase/ssr'

export async function middleware(req: NextRequest) {
  // Deja pasar la request
  const res = NextResponse.next()

  // Inicializa Supabase en el edge para mantener la sesión (refrescar cookies)
  const supabase = createMiddlewareClient(
    { req, res },
    {
      supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL!,
      supabaseKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    }
  )

  // Intenta leer/renovar la sesión (ajusta cookies en res si corresponde)
  await supabase.auth.getSession()

  return res
}

// Rutas donde corre el middleware (ajústalo si quieres)
export const config = {
  matcher: ['/', '/(cursos|galeria|admin|login|auth)(.*)'],
}

