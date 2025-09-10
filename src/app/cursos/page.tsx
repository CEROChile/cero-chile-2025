import Link from "next/link";
import { supabaseServer } from "../../lib/supabaseServer";

export const dynamic = "force-dynamic"; // evita cache en dev

type CourseRow = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  start_date: string | null;
  end_date: string | null;
  location: string | null;
  status: "open" | "closed" | "archived";
  cover_url: string | null;
};

function fmtDate(d?: string | null) {
  if (!d) return "";
  try {
    const as = new Date(d);
    if (!isNaN(as.getTime())) {
      const yyyy = as.getFullYear();
      const mm = String(as.getMonth() + 1).padStart(2, "0");
      const dd = String(as.getDate()).padStart(2, "0");
      return `${yyyy}-${mm}-${dd}`;
    }
  } catch {}
  return String(d);
}

export default async function CursosPage() {
  const s = supabaseServer();
  const { data, error } = await s
    .from("courses")
    .select("*")
    .eq("status", "open")
    .order("start_date", { ascending: true });

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-2xl font-semibold">Cursos</h1>
        <p className="text-red-600 text-sm mt-2">Error cargando cursos: {error.message}</p>
      </div>
    );
  }

  const courses = (data || []) as CourseRow[];

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Cursos</h1>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {courses.map((c) => (
          <div key={c.id} className="border rounded-lg p-4 space-y-2">
            {c.cover_url && (
              <div
                className="w-full h-32 bg-center bg-cover rounded"
                style={{ backgroundImage: `url(${c.cover_url})` }}
                aria-label={`Portada de ${c.title}`}
              />
            )}

            <h2 className="text-lg font-semibold leading-tight">
              <Link href={`/cursos/${c.slug}`} className="underline">
                {c.title}
              </Link>
            </h2>

            <div className="text-sm opacity-70">
              {fmtDate(c.start_date)}
              {c.end_date ? ` → ${fmtDate(c.end_date)}` : ""} · {c.location ?? ""}
            </div>

            {c.description && <p className="text-sm line-clamp-3">{c.description}</p>}

            <div className="text-xs uppercase opacity-70">Estado: {c.status}</div>

            {c.status === "open" && (
              <Link
                href={`/cursos/${c.slug}/inscripcion`}
                className="inline-block border px-3 py-1 text-sm mt-2 rounded"
              >
                Inscribirme
              </Link>
            )}
          </div>
        ))}

        {!courses.length && (
          <div className="col-span-full text-sm opacity-70">No hay cursos abiertos por ahora.</div>
        )}
      </div>
    </div>
  );
}
