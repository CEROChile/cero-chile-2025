import { cookies } from "next/headers";
import { createServerComponentClient } from "@supabase/auth-helpers-nextjs";
type Database = any;
export function supabaseServer() {
  return createServerComponentClient<Database>({ cookies });
}
