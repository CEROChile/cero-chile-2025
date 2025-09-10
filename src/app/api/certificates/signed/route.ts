import { NextResponse } from "next/server";
import { supabaseRoute } from "../../../../lib/supabaseRoute";
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "missing id" }, { status: 400 });
  const s = supabaseRoute();
  const { data: e } = await s.from("enrollments").select("inscription_pdf_url").eq("id", id).single();
  if (!e?.inscription_pdf_url) return NextResponse.json({ error: "not found" }, { status: 404 });
  const { data: signed, error } = await s.storage.from("certificates").createSignedUrl(e.inscription_pdf_url, 60*10);
  if (error || !signed?.signedUrl) return NextResponse.json({ error: "sign error" }, { status: 500 });
  return NextResponse.redirect(signed.signedUrl);
}
