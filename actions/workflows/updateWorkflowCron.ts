"use server";

import { revalidatePath } from "next/cache";
import { parseExpression } from "cron-parser";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function updateWorkflowCron({
  id,
  cron,
}: {
  id: string;
  cron: string;
}) {
  const userId = await requireAuth();
  try {
    const interval = parseExpression(cron, { tz: "UTC" });
    const nextRunAt = interval.next().toDate();
    await prisma.workflow.update({
      where: { id, userId },
      data: { cron, nextRunAt },
    });
  } catch {
    throw new Error("Invalid cron expression");
  }
  revalidatePath("/workflows");
}
