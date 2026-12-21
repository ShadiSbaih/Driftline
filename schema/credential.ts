import { z } from "zod";

// schema/credential.ts — name max 30, value max 500 (notes-13).
export const createCredentialSchema = z.object({
  name: z.string().min(1, "Name is required").max(30),
  value: z.string().min(1, "Value is required").max(500),
});

export type createCredentialSchemaType = z.infer<typeof createCredentialSchema>;
