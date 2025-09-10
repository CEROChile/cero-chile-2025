import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PROTECTED_ADMIN = ["/admin"];
const PROTECTED_GALLERY = ["/galeria"];

export function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const url = new URL(req.url);

  if (PROTECTED_ADMIN.some((p) => url.pathname.startsWith(p))) {
    res.headers.set("x-require-role", "staff");
    return res;
  }

  if (PROTECTED_GALLERY.some((p) => url.pathname.startsWith(p))) {
    res.headers.set("x-require-role", "auth");
    return res;
  }

  return res;
}

export const config = {
  matcher: ["/admin/:path*", "/galeria"],
};
