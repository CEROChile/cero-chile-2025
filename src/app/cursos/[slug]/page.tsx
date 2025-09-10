import Link from "next/link";
import { supabaseServer } from "../../../lib/supabaseServer";

export default async function CursoDetalle({ params }: { params: { slug: string } }) {
  const s = supabaseServer();
  const { data: c, error } = await s.from("courses").select("*").eq("slug", params.slug).single();
  if (error || !c) return <div className="p-6">Curso no encontrado.</div>;

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-4">
      <h1 className="text-2xl font-semibold">{c.title}</h1>
      <div className="text-sm opacity-70">
        {c.start_date ?? ""} {c.end_date ? `→ ${c.end_date}` : ""} · {c.location}
      </div>
      <p className="whitespace-pre-wrap">{c.description}</p>
      <div>
        {c.status === "open" ? (
          <Link href={`/cursos/${c.slug}/inscripcion`} className="border px-3 py-1">
            Inscribirme
          </Link>
        ) : (
          <span className="text-sm opacity-70">Inscripción cerrada</span>
        )}
      </div>
    </div>
  );
}
