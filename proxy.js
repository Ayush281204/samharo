import { NextResponse } from "next/server";

// Edge-compatible proxy: check for auth session cookie
// NextAuth v5 sets authjs.session-token (or next-auth.session-token) as JWT
export async function proxy(req) {
  const { pathname } = req.nextUrl;

  const publicRoutes = ["/login", "/register"];
  const isPublic = publicRoutes.some(r => pathname.startsWith(r));

  // Check for NextAuth session cookie (works in edge without node modules)
  const sessionToken =
    req.cookies.get("authjs.session-token")?.value ||
    req.cookies.get("next-auth.session-token")?.value ||
    req.cookies.get("__Secure-authjs.session-token")?.value ||
    req.cookies.get("__Secure-next-auth.session-token")?.value;

  const isLoggedIn = !!sessionToken;

  if (!isLoggedIn && !isPublic) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  if (isLoggedIn && isPublic) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
