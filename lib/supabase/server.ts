import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'
export const getSupabaseServer = () => {
  const cookieStore = cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll() },
        setAll(list) { list.forEach(({name,value,options}) => cookieStore.set(name,value,options)) },
      },
    }
  )
}
