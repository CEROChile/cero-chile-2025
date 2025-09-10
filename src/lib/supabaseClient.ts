"use client";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";
type Database = any;
export const supabase = createClientComponentClient<Database>();
