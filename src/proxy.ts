import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * proxy.ts (Next.js 16+) — substitui middleware.ts.
 *
 * Verificação leve apenas pela presença do cookie de sessão.
 * A verificação real (validade do JWT + role) é feita no layout
 * de /admin e em cada server action via lib/auth.ts.
 */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/admin")) {
    const token = req.cookies.get("clinic_exams_session")?.value;
    if (!token) {
      const url = req.nextUrl.clone();
      url.pathname = "/login";
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
