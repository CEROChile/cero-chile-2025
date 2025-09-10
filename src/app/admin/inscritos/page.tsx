import { getSessionWithRole, isStaff } from "../../../lib/auth";
import AdminNav from "../../../components/AdminNav";
import { supabaseServer } from "../../../lib/supabaseServer";
import { revalidatePath } from "next/cache";
export default async function AdminInscritos({ searchParams }: { searchParams: any }) {
  const { role } = await getSessionWithRole();
  if (!isStaff(role)) return <div className="p-6">Acceso restringido.</div>;
  const s = supabaseServer();
  const course = searchParams.course ?? ""; const pay = searchParams.pay ?? ""; const status = searchParams.status ?? "";
  let query = s.from("enrollments").select("*, courses(title)").order("created_at", { ascending: false });
  if (course) query = query.eq("course_id", course);
  if (pay) query = query.eq("payment_status", pay);
  if (status) query = query.eq("enrollment_status", status);
  const { data: rows } = await query; const { data: courses } = await s.from("courses").select("id,title");
  return (
    <div>
      <AdminNav />
      <div className="p-6">
        <form className="flex gap-2 mb-4">
          <select name="course" defaultValue={course} className="border p-2">
            <option value="">Todos los cursos</option>
            {courses?.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
          <select name="pay" defaultValue={pay} className="border p-2">
            <option value="">Pago (todos)</option><option value="pending">pending</option><option value="validating">validating</option><option value="paid">paid</option><option value="rejected">rejected</option>
          </select>
          <select name="status" defaultValue={status} className="border p-2">
            <option value="">Estado (todos)</option><option value="pending">pending</option><option value="confirmed">confirmed</option><option value="cancelled">cancelled</option>
          </select>
          <button className="border px-3">Filtrar</button>
        </form>
        <table className="w-full text-sm">
          <thead><tr><th>Fecha</th><th>Curso</th><th>Nombre</th><th>Email</th><th>Pago</th><th>Estado</th><th>PDF</th><th>Acciones</th></tr></thead>
          <tbody>
            {rows?.map(r => (
              <tr key={r.id} className="border-t">
                <td>{new Date(r.created_at!).toLocaleString()}</td>
                <td>{(r as any).courses?.title}</td>
                <td>{r.full_name}</td>
                <td>{r.email_raw}</td>
                <td>{r.payment_status}</td>
                <td>{r.enrollment_status}</td>
                <td>{r.inscription_pdf_url ? <a href={`/api/certificates/signed?id=${r.id}`} className="underline" target="_blank">Descargar</a> : "—"}</td>
                <td className="space-x-2">
                  <form action={markConfirmed} className="inline"><input type="hidden" name="id" value={r.id} /><button className="border px-2">Confirmar</button></form>
                  <form action={markPaid} className="inline"><input type="hidden" name="id" value={r.id} /><button className="border px-2">Marcar paid</button></form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
async function markConfirmed(formData: FormData) { "use server";
  const id = String(formData.get("id")); const s = supabaseServer();
  await s.from("enrollments").update({ enrollment_status: "confirmed" }).eq("id", id); revalidatePath("/admin/inscritos");
}
async function markPaid(formData: FormData) { "use server";
  const id = String(formData.get("id")); const s = supabaseServer();
  await s.from("enrollments").update({ payment_status: "paid" }).eq("id", id); revalidatePath("/admin/inscritos");
}
