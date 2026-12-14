"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { symmetricEncrypt } from "@/lib/encryption";
import {
  createCredentialSchema,
  type createCredentialSchemaType,
} from "@/schema/credential";

export async function createCredential(form: createCredentialSchemaType) {
  const { success, data } = createCredentialSchema.safeParse(form);
  if (!success) throw new Error("Invalid form data");
  const userId = await requireAuth();
  const encryptedValue = symmetricEncrypt(data.value);
  const result = await prisma.credential.create({
    data: { userId, name: data.name, value: encryptedValue },
    select: { id: true, name: true, createdAt: true },
  });
  revalidatePath("/credentials");
  return result;
}
