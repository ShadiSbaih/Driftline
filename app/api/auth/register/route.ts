import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { signLocalToken, LOCAL_TOKEN_COOKIE } from "@/lib/auth";

// Local dev auth (keyless fallback — no Clerk keys). Register with
// name/email/password; the user id is a cuid string, compatible with
// the Clerk-id strings the tutorial stores as userId.
const registerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
  }
  const { name, email, password } = parsed.data;
  const existing = await prisma.localUser.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json(
      { error: "An account with this email already exists" },
      { status: 400 }
    );
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.localUser.create({
    data: { name, email, passwordHash },
  });
  const token = signLocalToken(user.id);
  const response = NextResponse.json({
    id: user.id,
    name: user.name,
    email: user.email,
  });
  response.cookies.set(LOCAL_TOKEN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 30 * 24 * 60 * 60,
  });
  return response;
}
