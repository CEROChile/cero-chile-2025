import { NextResponse } from "next/server";
import { supabaseRoute } from "../../../lib/supabaseRoute";
import { sendInscriptionEmail } from "../../../lib/email";
import { generateInscriptionPDF } from "../../../lib/certificates";

export async function POST(req: Request) {
  try {
    const payload = await req.json();
    const s = supabaseRoute();

    const { course_id, email, full_name, rut, profession, institution, city, invoice_data, method, amount } = payload;

    const { data: course, error: cErr } = await s.from("courses").select("*").eq("id", course_id).single();
    if (cErr || !course) return NextResponse.json({ error: "Curso no encontrado" }, { status: 404 });

    const { data: enr, error: rpcErr } = await s.rpc("enroll_public_insert", {
      p_course_id: course_id,
      p_email: email,
      p_full_name: full_name,
      p_rut: rut || null,
      p_profession: profession || null,
      p_institution: institution || null,
      p_city: city || null,
      p_invoice_data: invoice_data || null,
      p_method: method || "webpay",
      p_amount: Number(amount ?? 0),
    });
    if (rpcErr || !enr) return NextResponse.json({ error: rpcErr?.message || "No se pudo crear la inscripción" }, { status: 400 });

    const courseDates = `${course.start_date ?? ""} — ${course.end_date ?? ""}`;
    const pdf = await generateInscriptionPDF({ enrollmentId: enr.id, fullName: full_name, courseTitle: course.title, courseDates });
    await s.from("enrollments").update({ inscription_pdf_url: pdf?.path || null }).eq("id", enr.id);

    await sendInscriptionEmail({ to: email, name: full_name, courseTitle: course.title, courseDates, payLink: course.payment_link ?? null });

    return NextResponse.json({ ok: true, enrollment_id: enr.id });
  } catch (e: any) {
    console.error("API_ENROLL_ERROR", e);
    return NextResponse.json({ error: e?.message || "Error" }, { status: 500 });
  }
}
