import { z } from "zod";

export const selectTaskSchema =z.object({
  id:z.string(),
  name: z.string(),
  done: z.boolean(),
  createdAt: z.date(),
  updatedAt: z.date(),
})

export const insertTaskSchema = selectTaskSchema.omit({
    createdAt: true,
    updatedAt: true
  });

export const updateTaskSchema = selectTaskSchema.omit({
    createdAt: true,
    updatedAt: true
  })
  .partial();

// Type Definitions
export type Task = z.infer<typeof selectTaskSchema>;

export type InsertTask = z.infer<typeof insertTaskSchema>;
