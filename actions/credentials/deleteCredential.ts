"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

// Deletes by the composite key userId+name. Presenter's caveat: this
// does NOT check whether a task uses the credential.
export async function deleteCredential(name: string) {
  const userId = await requireAuth();
  await prisma.credential.delete({
    where: { userId_name: { userId, name } },
  });
  revalidatePath("/credentials");
}
