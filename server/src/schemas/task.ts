import { z } from "zod";

export const TASK_STATUSES = ["todo", "in_progress", "done"] as const;

const title = z
  .string({ error: "Title is required" })
  .trim()
  .min(1, "Title is required")
  .max(120, "Title must be at most 120 characters");

// Empty string means "not assigned" -> stored as null.
const assignee = z
  .string({ error: "Assignee must be text" })
  .trim()
  .max(50, "Assignee must be at most 50 characters")
  .nullable()
  .transform((v) => (v ? v : null));

// Date only, format YYYY-MM-DD. Empty string / null clears it.
const dueDate = z
  .union([z.iso.date({ error: "Due date is invalid" }), z.literal(""), z.null()], {
    error: "Due date is invalid",
  })
  .transform((v) => (v ? new Date(`${v}T00:00:00.000Z`) : null));

const status = z.enum(TASK_STATUSES, {
  error: "Status must be one of: todo, in_progress, done",
});

export const createTaskSchema = z.object({
  title,
  assignee: assignee.optional(),
  dueDate: dueDate.optional(),
  status: status.optional(),
});

export const updateTaskSchema = z
  .object({
    title: title.optional(),
    assignee: assignee.optional(),
    dueDate: dueDate.optional(),
    status: status.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Nothing to update",
  });

export const idSchema = z.coerce
  .number({ error: "Invalid id" })
  .int("Invalid id")
  .positive("Invalid id");
