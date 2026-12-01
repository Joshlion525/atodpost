import { NextResponse, type NextRequest } from "next/server";
import { ValidationError } from "yup";
import { createSession, SESSION_COOKIE, SESSION_MAX_AGE_SECONDS } from "@/lib/auth/session";
import { loginSchema } from "@/lib/validation/auth";

/** Any credentials that pass the form's validation sign you in. */
export async function POST(request: NextRequest) {
  let credentials;
  try {
    credentials = await loginSchema.validate(await request.json(), { abortEarly: true });
  } catch (error) {
    const message = error instanceof ValidationError ? error.message : "Invalid request body.";
    return NextResponse.json({ message }, { status: 400 });
  }

  const session = createSession(credentials.name, credentials.email);
  if (!session) {
    return NextResponse.json({ message: "Enter a valid name and email address." }, { status: 400 });
  }

  const response = NextResponse.json({ user: session.user });
  response.cookies.set(SESSION_COOKIE, session.value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
  return response;
}
