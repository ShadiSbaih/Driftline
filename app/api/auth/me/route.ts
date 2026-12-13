import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId, isClerkConfigured } from "@/lib/auth";

export async function GET() {
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ user: null });
  if (isClerkConfigured()) {
    return NextResponse.json({ user: { id: userId } });
  }
  const user = await prisma.localUser.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true },
  });
  return NextResponse.json({ user });
}
