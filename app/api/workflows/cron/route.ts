import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { prisma } from "@/lib/prisma";
import { getAppUrl } from "@/lib/helper/appUrl";

// GET /api/workflows/cron (notes-12 §1.13).
// Finds published workflows whose nextRunAt is due and triggers each
// one via the execute API (Bearer API_SECRET). Protected by the same
// constant-time Bearer API_SECRET check as /api/workflows/execute.
export async function GET(request: Request) {
  if (!isValidSecret(request.headers.get("Authorization"))) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const now = new Date();
  const workflows = await prisma.workflow.findMany({
    where: {
      status: "PUBLISHED",
      cron: { not: null },
      nextRunAt: { lte: now },
    },
    select: { id: true },
  });

  const apiSecret = process.env.API_SECRET;
  for (const workflow of workflows) {
    try {
      await fetch(
        getAppUrl(
          `api/workflows/execute?workflowId=${workflow.id}`
        ),
        {
          headers: apiSecret
            ? { Authorization: `Bearer ${apiSecret}` }
            : {},
        }
      );
    } catch (error) {
      console.error(`Failed to trigger workflow ${workflow.id}`, error);
    }
  }

  return NextResponse.json({ workflowsToRun: workflows.length });
}

function isValidSecret(authHeader: string | null): boolean {
  const apiSecret = process.env.API_SECRET;
  if (!apiSecret) return false;
  if (!authHeader?.startsWith("Bearer ")) return false;
  const secret = authHeader.slice("Bearer ".length);
  try {
    return timingSafeEqual(Buffer.from(secret), Buffer.from(apiSecret));
  } catch {
    return false;
  }
}
