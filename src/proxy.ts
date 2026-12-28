import { NextRequest, NextResponse } from "next/server";

export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/admin/login") return NextResponse.next();

  const token = request.cookies.get("hemt_admin_session");
  if (token) {
    const backend = process.env.BACKEND_URL || "http://127.0.0.1:3001";
    try {
      const session = await fetch(`${backend}/api/admin/session`, {
        headers: { cookie: `hemt_admin_session=${encodeURIComponent(token.value)}` },
        cache: "no-store",
        redirect: "error",
      });
      if (session.ok && (await session.json()).authenticated) return NextResponse.next();
    } catch {
      // Keep protected pages closed if the backend cannot verify the session.
    }
  }
  return NextResponse.redirect(new URL("/admin/login", request.url));
}

export const config = { matcher: ["/admin/:path*"] };
