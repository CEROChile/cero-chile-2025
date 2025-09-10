import { getSessionWithRole, isStaff } from "../../../lib/auth";
import AdminNav from "../../../components/AdminNav";
import { supabaseServer } from "../../../lib/supabaseServer";
import Link from "next/link";
export default async function AdminCursos() {
  const { role } = await getSessionWithRole();
  if (!isStaff(role)) return <div className="p-6">Acceso restringido.</div>;
  const s = supabaseServer();
  const { data: courses } = await s.from("courses").select("*").order("created_at", { ascending: false });
  return (
    <div>
      <AdminNav />
      <div className="p-6">
        <form action={createCourse} className="flex gap-2 mb-4">
          <input name="title" placeholder="Título" className="border p-2" required />
          <input name="slug" placeholder="slug" className="border p-2" required />
          <input name="payment_link" placeholder="Payment link (opcional)" className="border p-2" />
          <button className="border px-3">Crear</button>
        </form>
        <table className="w-full text-sm">
          <thead><tr><th>Curso</th><th>Fechas</th><th>Status</th><th>Pago</th><th></th></tr></thead>
          <tbody>
            {courses?.map(c => (
              <tr key={c.id} className="border-t">
                <td><Link href={`/cursos/${c.slug}`} className="underline">{c.title}</Link></td>
                <td>{c.start_date} → {c.end_date ?? "—"}</td>
                <td>{c.status}</td>
                <td>{c.payment_link ? "🔗" : "—"}</td>
                <td>
                  <form action={updateCourse} className="flex gap-2">
                    <input type="hidden" name="id" value={c.id} />
                    <select name="status" defaultValue={c.status} className="border p-1">
                      <option value="open">open</option><option value="closed">closed</option><option value="archived">archived</option>
                    </select>
                    <input name="payment_link" defaultValue={c.payment_link ?? ""} placeholder="Payment link" className="border p-1" />
                    <button className="border px-2">Guardar</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
async function createCourse(formData: FormData) { "use server";
  const s = supabaseServer();
  const title = String(formData.get("title"));
  const slug = String(formData.get("slug"));
  const payment_link = String((formData.get("payment_link")||""));
  await s.from("courses").insert({ title, slug, status: "open", payment_link: payment_link || null });
}
async function updateCourse(formData: FormData) { "use server";
  const s = supabaseServer();
  const id = String(formData.get("id"));
  const status = String(formData.get("status")) as any;
  const payment_link = String((formData.get("payment_link")||""));
  await s.from("courses").update({ status, payment_link: payment_link || null }).eq("id", id);
}
