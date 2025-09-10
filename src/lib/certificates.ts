import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { supabaseServer } from "./supabaseServer";
export async function generateInscriptionPDF({
  enrollmentId, fullName, courseTitle, courseDates,
}: { enrollmentId: string; fullName: string; courseTitle: string; courseDates: string; }) {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595.28, 841.89]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  page.drawText("Certificado de Inscripción", { x: 160, y: 760, size: 24, font, color: rgb(0,0,0) });
  page.drawText(`Nombre: ${fullName}`, { x: 80, y: 700, size: 14, font });
  page.drawText(`Curso: ${courseTitle}`, { x: 80, y: 675, size: 14, font });
  page.drawText(`Fechas: ${courseDates}`, { x: 80, y: 650, size: 14, font });
  page.drawText(`ID Inscripción: ${enrollmentId}`, { x: 80, y: 625, size: 12, font, color: rgb(0.3,0.3,0.3) });
  page.drawText("Emitido por CERO Chile", { x: 80, y: 580, size: 12, font });
  const bytes = await pdf.save();
  const s = supabaseServer();
  const path = `certificates/${enrollmentId}/inscripcion.pdf`;
  const { error } = await s.storage.from("certificates").upload(path, bytes, { contentType: "application/pdf", upsert: true });
  if (error) throw error;
  const { data: signed } = await s.storage.from("certificates").createSignedUrl(path, 60*60*24*30);
  return { path, url: signed?.signedUrl };
}
