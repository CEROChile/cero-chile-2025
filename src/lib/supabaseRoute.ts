import { cookies } from "next/headers";
import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";
type Database = any;
export function supabaseRoute() {
  return createRouteHandlerClient<Database>({ cookies });
}
