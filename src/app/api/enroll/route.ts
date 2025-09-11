// src/app/api/enroll/route.ts
import { NextResponse } from "next/server";
import { supabaseRoute } from "../../../lib/supabaseRoute";
import { sendInscriptionEmail } from "../../../lib/email";
import { generateInscriptionPDF } from "../../../lib/certificates";

/**
 * Recibe inscripciones públicas y crea el registro vía RPC security definer:
 *   public.enroll_public_insert(
 *     _course_id uuid,
 *     _full_name text,
 *     _email text,
 *     _rut text,
 *     _profession text,
 *     _institution text,
 *     _city text,
 *     _method text,         -- 'webpay' | 'transfer' | 'oc'
 *     _amount numeric,      -- opcional
 *     _invoice_data jsonb   -- aquí mandamos { specialty: string }
 *   )
 *
 * Luego genera PDF de inscripción, lo sube a Storage, y envía el email.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      course_id,
      full_name,
      email,
      rut,
      profession,
      institution,
      city,
      method,        // "webpay" | "transfer" | "oc"
      amount,        // number | null
      invoice_data,  // { specialty?: string } | null
    } = body ?? {};

    // Validaciones mínimas
    if (!course_id || !full_name || !email || !rut) {
      return NextResponse.json(
        { error: "Faltan datos obligatorios (course_id, full_name, email, rut)." },
        { status: 400 }
      );
    }

    const s = supabaseRoute();

    // Llamada al RPC con todos los parámetros (incluyendo invoice_data.specialty)
    const { data, error } = await s.rpc("enroll_public_insert", {
      _course_id: course_id,
      _full_name: full_name,
      _email: email,
      _rut: rut,
      _profession: profession ?? null,
      _institution: institution ?? null,
      _city: city ?? null,
      _method: method ?? "webpay",
      _amount: amount ?? null,
      _invoice_data: invoice_data ?? null, // <- AQUÍ VA specialty
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // El RPC debe devolver el registro creado (incl. id)
    const enrollment = data as { id: string };

    // 1) Generar y subir PDF de inscripción
    await generateInscriptionPDF(enrollment.id);

    // 2) Enviar email de confirmación
    await sendInscriptionEmail({
      to: email,
      fullName: full_name,
      courseId: course_id,
      enrollmentId: enrollment.id,
    });

    return NextResponse.json({ ok: true, id: enrollment.id });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Error interno procesando la inscripción";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
