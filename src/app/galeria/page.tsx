import { getSessionWithRole } from "../../lib/auth";
import { supabaseServer } from "../../lib/supabaseServer";
export default async function Galeria() {
  const { session } = await getSessionWithRole();
  if (!session) return <div className="p-6">Debes iniciar sesión.</div>;
  const s = supabaseServer();
  const { data: confirmed } = await s.from("enrollments")
    .select("course_id, courses(title)")
    .eq("user_id", session.user.id)
    .or("enrollment_status.eq.confirmed,payment_status.eq.paid");
  const courseIds = (confirmed||[]).map((r:any) => r.course_id);
  if (!courseIds.length) return <div className="p-6">Aún no tienes cursos habilitados.</div>;
  const { data: media } = await s.from("media").select("*").in("course_id", courseIds).order("created_at", { ascending: false });
  return (
    <div className="p-6 grid md:grid-cols-4 gap-4">
      {media?.map(m => (
        <a key={m.id} href={`/api/media/signed?id=${m.id}`} className="block border rounded p-2 text-sm underline">
          {m.title || "Archivo"}
        </a>
      ))}
    </div>
  );
}
