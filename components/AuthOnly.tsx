'use client'
import { useEffect, useState } from 'react'
import { createSupabaseClient } from '@/lib/supabase/client'
import Link from 'next/link'

export default function AuthOnly({ children }: { children: React.ReactNode }) {
  const [ok, setOk] = useState<boolean | null>(null)

  useEffect(() => {
    const s = createSupabaseClient()
    s.auth.getSession().then(({ data }) => setOk(Boolean(data.session)))
  }, [])

  if (ok === null) return <p>Cargando...</p>
  if (!ok) {
    return (
      <p>
        Requiere iniciar sesión. Ir a{' '}
        <Link className="underline" href="/login">/login</Link>
      </p>
    )
  }
  return <>{children}</>
}
