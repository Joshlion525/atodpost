import { NextResponse, type NextRequest } from "next/server";
import { ValidationError } from "yup";
import { findUserByCredentials, SESSION_COOKIE, SESSION_MAX_AGE_SECONDS, toSessionUser } from "@/lib/auth/session";
import { loginSchema } from "@/lib/validation/auth";

export async function POST(request: NextRequest) {
  let credentials;
  try {
    credentials = await loginSchema.validate(await request.json(), { abortEarly: true });
  } catch (error) {
    const message = error instanceof ValidationError ? error.message : "Invalid request body.";
    return NextResponse.json({ message }, { status: 400 });
  }

  const user = findUserByCredentials(credentials.email, credentials.password);
  if (!user) {
    return NextResponse.json({ message: "Incorrect email or password." }, { status: 401 });
  }

  const response = NextResponse.json({ user: toSessionUser(user) });
  response.cookies.set(SESSION_COOKIE, user.id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
  return response;
}
