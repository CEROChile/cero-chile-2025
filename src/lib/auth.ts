import { supabaseServer } from "./supabaseServer";
export async function getSessionWithRole() {
  const s = supabaseServer();
  const { data: { session } } = await s.auth.getSession();
  if (!session) return { session: null, role: "anon" } as const;
  const { data: userRow } = await s.from("users").select("role").eq("id", session.user.id).maybeSingle();
  return { session, role: (userRow?.role as any) ?? "alumno" } as const;
}
export function isStaff(role: string | null | undefined) {
  return !!role && ["admin","gestor","prof"].includes(role);
}
