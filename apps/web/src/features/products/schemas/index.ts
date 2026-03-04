// import { createInsertSchema, createSelectSchema } from "drizzle-zod";
// import { z } from "zod";

// import { baseSubjectSchema } from "core/zod";
// // import { lesson } from "@repo/database";



// export const lessonSchema = createSelectSchema(lesson);

// export const lessonWithSubjectSchema = lessonSchema.extend({
//   subject: baseSubjectSchema.optional()
// });

// export type LessonT = z.infer<typeof lessonSchema>;
// export type LessonWithSubjectT = z.infer<typeof lessonWithSubjectSchema>;

// export const createLessonSchema = createInsertSchema(lesson).omit({
//   id: true,
//   slug: true,
//   createdAt: true,
//   updatedAt: true
// });

// export type CreateLessonSchemaT = z.infer<typeof createLessonSchema>;

// export const updateLessonSchema = createLessonSchema.partial();

// export type UpdateLessonSchemaT = z.infer<typeof updateLessonSchema>;
