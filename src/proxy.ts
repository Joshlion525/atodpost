import { NextResponse, type NextRequest } from "next/server";
import { getUserFromSession, SESSION_COOKIE } from "@/lib/auth/session";

/** Sends signed-out visitors to /login and signed-in visitors away from it. */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const user = getUserFromSession(request.cookies.get(SESSION_COOKIE)?.value);
  const isLoginPage = pathname === "/login";

  if (!user && !isLoginPage) {
    const loginUrl = new URL("/login", request.url);
    if (pathname !== "/") loginUrl.searchParams.set("from", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  if (user && isLoginPage) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Skip API routes, Next internals and files with an extension (images, favicon…).
  matcher: ["/((?!api|_next/static|_next/image|.*\\..*).*)"],
};
