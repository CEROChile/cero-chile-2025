import { getSessionWithRole, isStaff } from "../../lib/auth";
import AdminNav from "../../components/AdminNav";
import { supabaseServer } from "../../lib/supabaseServer";
export default async function AdminHome() {
  const { role } = await getSessionWithRole();
  if (!isStaff(role)) return <div className="p-6">Acceso restringido.</div>;
  const s = supabaseServer();
  const { data: counts } = await s.rpc("admin_counts");
  return (
    <div>
      <AdminNav />
      <div className="p-6 grid gap-4 md:grid-cols-3">
        <div className="border rounded p-4"><b>Cursos</b><div>{counts?.courses ?? 0}</div></div>
        <div className="border rounded p-4"><b>Inscritos</b><div>{counts?.enrollments ?? 0}</div></div>
        <div className="border rounded p-4"><b>Pagos confirmados</b><div>{counts?.paid ?? 0}</div></div>
      </div>
    </div>
  );
}
