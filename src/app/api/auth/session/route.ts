import { NextResponse, type NextRequest } from "next/server";
import { getUserFromSession, SESSION_COOKIE } from "@/lib/auth/session";

export async function GET(request: NextRequest) {
  const user = getUserFromSession(request.cookies.get(SESSION_COOKIE)?.value);
  if (!user) return NextResponse.json({ message: "Not signed in." }, { status: 401 });
  return NextResponse.json({ user });
}
