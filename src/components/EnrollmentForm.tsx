"use client";

import { useState } from "react";

type Props = {
  courseId: string;
  courseTitle?: string;
  startDate?: string | null;
  endDate?: string | null;
};

// Opciones predefinidas (puedes ajustar libremente)
const PROFESIONES = [
  { value: "Medico", label: "Médico/a" },
  { value: "Kinesiologo", label: "Kinesiólogo/a" },
  { value: "Enfermero", label: "Enfermero/a" },
  { value: "Residente", label: "Residente" },
  { value: "Estudiante", label: "Estudiante" },
  { value: "Otra", label: "Otra" },
];

const ESPECIALIDADES = [
  { value: "Traumatologo", label: "Traumatólogo/a" },
  { value: "Otra", label: "Otra" },
];

const NACIONALIDADES = [
  "Chilena",
  "Argentina",
  "Peruana",
  "Boliviana",
  "Paraguaya",
  "Uruguaya",
  "Brasileña",
  "Otra",
];

const EXPERIENCIA = [
  "Residente",
  "Traumatólogo sin formación en reconstrucción",
  "Traumatólogo con formación en reconstrucción (menos de 5 años de experiencia)",
  "Traumatólogo con formación en reconstrucción (más de 5 años de experiencia)",
];

// Nota: Tu tabla usa method: 'webpay' | 'transfer' | 'oc'.
// Mapeamos las etiquetas del UI a esos valores.
// “Pago el día del curso vía tarjeta” lo tratamos como webpay, y guardamos un flag en invoice_data.
const METODOS_UI = [
  { label: "Botón de pago (Webpay)", method: "webpay", extra: { payment_timing: "online" } },
  { label: "Pago el día del curso vía tarjeta", method: "webpay", extra: { payment_timing: "same_day" } },
  { label: "Transferencia", method: "transfer", extra: { payment_timing: "manual" } },
];

export default function EnrollmentForm({ courseId, courseTitle, startDate, endDate }: Props) {
  // Campos base
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [rut, setRut] = useState("");

  // Profesión (select + "Otra")
  const [profession, setProfession] = useState<string>("Medico");
  const [otherProfession, setOtherProfession] = useState("");

  // Especialidad (select + "Otra")
  const [specialty, setSpecialty] = useState<string>("Traumatologo");
  const [otherSpecialty, setOtherSpecialty] = useState("");

  // Nacionalidad (select + "Otra")
  const [nationality, setNationality] = useState<string>("Chilena");
  const [otherNationality, setOtherNationality] = useState("");

  // Nivel de experiencia (select)
  const [experienceLevel, setExperienceLevel] = useState<string>(EXPERIENCIA[0]);

  // Institución / ciudad
  const [institution, setInstitution] = useState("");
  const [city, setCity] = useState("");

  // Restricción alimentaria (texto libre)
  const [dietaryRestriction, setDietaryRestriction] = useState("");

  // Factura (sí/no)
  const [invoiceRequired, setInvoiceRequired] = useState<"Si" | "No">("No");

  // Método de pago (select mapeado a schema)
  const [paymentIdx, setPaymentIdx] = useState<number>(0);
  const [amount, setAmount] = useState<string>(""); // opcional

  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  function fmtDate(d?: string | null) {
    if (!d) return "";
    const as = new Date(d);
    if (!isNaN(as.getTime())) {
      const yyyy = as.getFullYear();
      const mm = String(as.getMonth() + 1).padStart(2, "0");
      const dd = String(as.getDate()).padStart(2, "0");
      return `${yyyy}-${mm}-${dd}`;
    }
    return String(d);
  }

  // Validación sencilla de RUT (permite pasaporte si no calza)
  function isValidRUTorPass(v: string) {
    const s = v.trim();
    const rutRegex = /^[0-9]{6,9}-[0-9kK]$/;
    if (rutRegex.test(s)) return true;
    return s.length >= 6;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);

    if (!fullName || !email) {
      setMsg({ ok: false, text: "Nombre completo y email son obligatorios." });
      return;
    }
    if (!isValidRUTorPass(rut)) {
      setMsg({ ok: false, text: "RUT (xx...-x) o Pasaporte inválido." });
      return;
    }

    const payment = METODOS_UI[paymentIdx];
    const method = payment.method as "webpay" | "transfer" | "oc";

    // Normalización de campos “Otra”
    const professionFinal = profession === "Otra" ? (otherProfession || "Otra") : profession;
    const specialtyFinal = specialty === "Otra" ? (otherSpecialty || "Otra") : "Traumatólogo/a";
    const nationalityFinal =
      nationality === "Otra" ? (otherNationality || "Otra") : nationality;

    setLoading(true);
    try {
      const payload = {
        course_id: courseId,
        full_name: fullName,
        email: email,
        rut,
        profession: professionFinal,
        institution,
        city,
        method, // webpay | transfer | oc (mapeado)
        amount: amount ? Number(amount) : null,
        // Todo lo adicional (no nativo del schema) va en invoice_data
        invoice_data: {
          specialty: specialtyFinal,              // requerido por tu necesidad
          nationality: nationalityFinal,          // del select
          experience_level: experienceLevel,      // del select
          dietary_restriction: dietaryRestriction || null,
          invoice_required: invoiceRequired === "Si",
          payment_label: payment.label,
          ...payment.extra,                       // p.ej. payment_timing
        },
      };

      const res = await fetch("/api/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const t = await res.text();
        throw new Error(t || "Error de inscripción");
      }

      setMsg({ ok: true, text: "Inscripción recibida. Te enviaremos el comprobante (PDF) por correo." });

      // Limpieza de formulario
      setFullName("");
      setEmail("");
      setRut("");
      setProfession("Medico");
      setOtherProfession("");
      setSpecialty("Traumatologo");
      setOtherSpecialty("");
      setNationality("Chilena");
      setOtherNationality("");
      setExperienceLevel(EXPERIENCIA[0]);
      setInstitution("");
      setCity("");
      setDietaryRestriction("");
      setInvoiceRequired("No");
      setPaymentIdx(0);
      setAmount("");
    } catch (err: any) {
      setMsg({ ok: false, text: err?.message || "Error al inscribir" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="opacity-70 text-sm">
        {fmtDate(startDate)} {endDate ? `→ ${fmtDate(endDate)}` : ""}
      </div>
      {courseTitle && <h2 className="text-xl font-semibold">Inscripción — {courseTitle}</h2>}

      <form onSubmit={onSubmit} className="space-y-5">
        {/* Nombre / Email */}
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm mb-1">Nombre completo</label>
            <input
              className="border rounded w-full p-2"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-sm mb-1">Email</label>
            <input
              type="email"
              className="border rounded w-full p-2"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>

        {/* RUT */}
        <div>
          <label className="block text-sm mb-1">RUT (xxxxxxxx-x) / Pasaporte</label>
          <input
            className="border rounded w-full p-2"
            value={rut}
            onChange={(e) => setRut(e.target.value)}
            required
          />
        </div>

        {/* Profesión + Especialidad */}
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm mb-1">Profesión</label>
            <select
              className="border rounded w-full p-2"
              value={profession}
              onChange={(e) => setProfession(e.target.value)}
            >
              {PROFESIONES.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
            {profession === "Otra" && (
              <input
                className="border rounded w-full p-2 mt-2"
                placeholder="Indica tu profesión"
                value={otherProfession}
                onChange={(e) => setOtherProfession(e.target.value)}
                required
              />
            )}
          </div>

          <div>
            <label className="block text-sm mb-1">Especialidad</label>
            <select
              className="border rounded w-full p-2"
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
            >
              {ESPECIALIDADES.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
            {specialty === "Otra" && (
              <input
                className="border rounded w-full p-2 mt-2"
                placeholder="Indica tu especialidad"
                value={otherSpecialty}
                onChange={(e) => setOtherSpecialty(e.target.value)}
                required
              />
            )}
          </div>
        </div>

        {/* Nacionalidad + Nivel de experiencia */}
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm mb-1">Nacionalidad</label>
            <select
              className="border rounded w-full p-2"
              value={nationality}
              onChange={(e) => setNationality(e.target.value)}
            >
              {NACIONALIDADES.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
            {nationality === "Otra" && (
              <input
                className="border rounded w-full p-2 mt-2"
                placeholder="Indica tu nacionalidad"
                value={otherNationality}
                onChange={(e) => setOtherNationality(e.target.value)}
                required
              />
            )}
          </div>

          <div>
            <label className="block text-sm mb-1">Nivel de experiencia</label>
            <select
              className="border rounded w-full p-2"
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
            >
              {EXPERIENCIA.map((x) => (
                <option key={x} value={x}>{x}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Institución / Ciudad */}
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm mb-1">Institución</label>
            <input
              className="border rounded w-full p-2"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm mb-1">Ciudad</label>
            <input
              className="border rounded w-full p-2"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>
        </div>

        {/* Restricción alimentaria */}
        <div>
          <label className="block text-sm mb-1">¿Cuentas con alguna restricción alimentaria?</label>
          <input
            className="border rounded w-full p-2"
            placeholder="Opcional"
            value={dietaryRestriction}
            onChange={(e) => setDietaryRestriction(e.target.value)}
          />
        </div>

        {/* Factura / Pago */}
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm mb-1">Pago con factura</label>
            <select
              className="border rounded w-full p-2"
              value={invoiceRequired}
              onChange={(e) => setInvoiceRequired(e.target.value as "Si" | "No")}
            >
              <option value="Si">Sí</option>
              <option value="No">No</option>
            </select>
          </div>

          <div>
            <label className="block text-sm mb-1">Método de pago</label>
            <select
              className="border rounded w-full p-2"
              value={paymentIdx}
              onChange={(e) => setPaymentIdx(Number(e.target.value))}
            >
              {METODOS_UI.map((m, idx) => (
                <option key={m.label} value={idx}>{m.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Monto opcional */}
        <div className="max-w-xs">
          <label className="block text-sm mb-1">Monto (opcional)</label>
          <input
            className="border rounded w-full p-2"
            type="number"
            min={0}
            step="1000"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>

        <button
          type="submit"
          className="border rounded px-4 py-2 text-sm disabled:opacity-50"
          disabled={loading}
        >
          {loading ? "Enviando..." : "Inscribirme"}
        </button>

        {msg && (
          <p className={`text-sm mt-2 ${msg.ok ? "text-green-700" : "text-red-600"}`}>
            {msg.text}
          </p>
        )}
      </form>
    </div>
  );
}

