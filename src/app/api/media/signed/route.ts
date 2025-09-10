import { NextResponse } from "next/server";
import { supabaseRoute } from "../../../../lib/supabaseRoute";
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const s = supabaseRoute();
  const { data: m } = await s.from("media").select("id, course_id, file_url").eq("id", id).single();
  if (!m) return NextResponse.json({ error: "not found" }, { status: 404 });
  const storagePath = m.file_url?.startsWith("gallery/") ? m.file_url : `gallery/${m.course_id}/${m.id}`;
  const { data: signed, error } = await s.storage.from("gallery").createSignedUrl(storagePath, 60*10);
  if (error || !signed?.signedUrl) return NextResponse.json({ error: "sign error" }, { status: 500 });
  return NextResponse.redirect(signed.signedUrl);
}
