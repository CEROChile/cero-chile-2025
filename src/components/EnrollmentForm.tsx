"use client";
import * as React from "react";
export default function EnrollmentForm({ courseId, defaultEmail = "" }: { courseId: string; defaultEmail?: string }) {
  const [loading, setLoading] = React.useState(false);
  const [msg, setMsg] = React.useState<string | null>(null);
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setMsg(null); setLoading(true);
    const fd = new FormData(e.currentTarget);
    const payload = {
      course_id: courseId,
      email: String(fd.get("email") || ""),
      full_name: String(fd.get("full_name") || ""),
      rut: String(fd.get("rut") || ""),
      profession: String(fd.get("profession") || ""),
      institution: String(fd.get("institution") || ""),
      city: String(fd.get("city") || ""),
      invoice_data: null,
      method: String(fd.get("method") || "webpay"),
      amount: Number(fd.get("amount") || 0),
    };
    try {
      const res = await fetch("/api/enroll", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Error al inscribir");
      setMsg("Inscripción creada ✅. Revisa tu correo.");
      (e.currentTarget as HTMLFormElement).reset();
    } catch (err: any) {
      setMsg(err?.message || "Error al enviar");
    } finally { setLoading(false); }
  }
  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div><label className="block text-sm">Nombre completo</label><input name="full_name" className="border p-2 w-full" required /></div>
      <div><label className="block text-sm">Email</label><input type="email" name="email" defaultValue={defaultEmail} className="border p-2 w-full" required /></div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div><label className="block text-sm">RUT</label><input name="rut" className="border p-2 w-full" /></div>
        <div><label className="block text-sm">Profesión</label><input name="profession" className="border p-2 w-full" /></div>
        <div><label className="block text-sm">Institución</label><input name="institution" className="border p-2 w-full" /></div>
        <div><label className="block text-sm">Ciudad</label><input name="city" className="border p-2 w-full" /></div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div><label className="block text-sm">Método de pago</label>
          <select name="method" defaultValue="webpay" className="border p-2 w-full">
            <option value="webpay">Webpay</option><option value="transfer">Transferencia</option><option value="oc">Orden de compra</option>
          </select>
        </div>
        <div><label className="block text-sm">Monto (opcional)</label>
          <input name="amount" type="number" className="border p-2 w-full" min={0} step="1000" />
        </div>
      </div>
      <button disabled={loading} className="border px-4 py-2">{loading ? "Enviando..." : "Inscribirme"}</button>
      {msg && <div className="text-sm mt-2">{msg}</div>}
    </form>
  );
}
