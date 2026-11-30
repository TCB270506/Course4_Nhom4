import { Router, type Response } from "express";
import type { ZodError } from "zod";
import { prisma } from "../db.js";
import { createTaskSchema, idSchema, updateTaskSchema } from "../schemas/task.js";

export const tasksRouter = Router();

function badRequest(res: Response, error: ZodError) {
  res.status(400).json({ error: error.issues[0]?.message ?? "Invalid request" });
}

function notFound(res: Response) {
  res.status(404).json({ error: "Task not found" });
}

// GET /api/tasks - newest first
tasksRouter.get("/", async (_req, res) => {
  const tasks = await prisma.task.findMany({
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
  res.json(tasks);
});

// GET /api/tasks/:id
tasksRouter.get("/:id", async (req, res) => {
  const id = idSchema.safeParse(req.params.id);
  if (!id.success) return badRequest(res, id.error);

  const task = await prisma.task.findUnique({ where: { id: id.data } });
  if (!task) return notFound(res);
  res.json(task);
});

// POST /api/tasks
tasksRouter.post("/", async (req, res) => {
  const body = createTaskSchema.safeParse(req.body ?? {});
  if (!body.success) return badRequest(res, body.error);

  const task = await prisma.task.create({ data: body.data });
  res.status(201).json(task);
});

// PUT /api/tasks/:id - partial update of the given fields
tasksRouter.put("/:id", async (req, res) => {
  const id = idSchema.safeParse(req.params.id);
  if (!id.success) return badRequest(res, id.error);
  const body = updateTaskSchema.safeParse(req.body ?? {});
  if (!body.success) return badRequest(res, body.error);

  const existing = await prisma.task.findUnique({ where: { id: id.data } });
  if (!existing) return notFound(res);

  const task = await prisma.task.update({ where: { id: id.data }, data: body.data });
  res.json(task);
});

// DELETE /api/tasks/:id
tasksRouter.delete("/:id", async (req, res) => {
  const id = idSchema.safeParse(req.params.id);
  if (!id.success) return badRequest(res, id.error);

  const existing = await prisma.task.findUnique({ where: { id: id.data } });
  if (!existing) return notFound(res);

  await prisma.task.delete({ where: { id: id.data } });
  res.status(204).end();
});
