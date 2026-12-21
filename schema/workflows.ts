import { z } from "zod";

// schema/workflows.ts — create/duplicate workflow form schemas.
// Max-lengths are [uncertain] in the notes (50 vs 80 possibly swapped);
// 50 for name and 80 for description are used here.
export const createWorkflowSchema = z.object({
  name: z.string().min(1, "Name is required").max(50),
  description: z.string().max(80).optional(),
});

export type createWorkflowSchemaType = z.infer<typeof createWorkflowSchema>;

export const duplicateWorkflowSchema = createWorkflowSchema.extend({
  workflowId: z.string(),
});

export type duplicateWorkflowSchemaType = z.infer<
  typeof duplicateWorkflowSchema
>;
