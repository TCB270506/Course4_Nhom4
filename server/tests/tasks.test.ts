import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../src/app.js";
import { prisma } from "../src/db.js";

// API tests for the existing stories on main (US-01 CRUD, US-02 due date, US-03 status rule).
// The DB is emptied before each test in tests/setup.ts.

function createTask(data: { title: string; assignee?: string; status?: string; createdAt?: Date }) {
  return prisma.task.create({ data });
}

describe("POST /api/tasks", () => {
  it("US-01 AC1: creates a task with status todo and returns 201", async () => {
    const res = await request(app).post("/api/tasks").send({ title: "Viết PRD" });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: expect.any(Number),
      title: "Viết PRD",
      status: "todo",
      assignee: null,
      dueDate: null,
    });
    const saved = await prisma.task.findUnique({ where: { id: res.body.id } });
    expect(saved?.title).toBe("Viết PRD");
    expect(await prisma.task.count()).toBe(1);
  });

  it("US-01 AC3: returns 400 'Title is required' for an empty title and saves nothing", async () => {
    const res = await request(app).post("/api/tasks").send({ title: "" });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Title is required" });
    expect(await prisma.task.count()).toBe(0);
  });

  it("US-01 AC2/AC3: a title of only spaces is treated as empty (400)", async () => {
    const res = await request(app).post("/api/tasks").send({ title: "   " });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Title is required" });
    expect(await prisma.task.count()).toBe(0);
  });

  it("US-02 AC1: stores assignee and due date (YYYY-MM-DD -> UTC midnight)", async () => {
    const res = await request(app)
      .post("/api/tasks")
      .send({ title: "Thiết kế DB", assignee: "Minh", dueDate: "2026-12-15" });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ assignee: "Minh", dueDate: "2026-12-15T00:00:00.000Z" });
  });

  it("US-02 AC2: returns 400 'Due date is invalid' for an impossible date and saves nothing", async () => {
    const res = await request(app)
      .post("/api/tasks")
      .send({ title: "Báo cáo", dueDate: "2026-02-31" });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Due date is invalid" });
    expect(await prisma.task.count()).toBe(0);
  });
});

describe("GET /api/tasks", () => {
  it("lists tasks newest first (US-01 AC1: new task appears at the top)", async () => {
    await createTask({ title: "Older", createdAt: new Date("2026-11-01T08:00:00Z") });
    await createTask({ title: "Newer", createdAt: new Date("2026-11-02T08:00:00Z") });

    const res = await request(app).get("/api/tasks");

    expect(res.status).toBe(200);
    expect(res.body.map((t: { title: string }) => t.title)).toEqual(["Newer", "Older"]);
  });

  it("GET /api/tasks/:id returns 404 'Task not found' for an unknown id", async () => {
    const res = await request(app).get("/api/tasks/999999");

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Task not found" });
  });

  it("GET /api/tasks/:id returns 400 for an id that is not a positive integer", async () => {
    const res = await request(app).get("/api/tasks/abc");

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/invalid id/i);
  });
});

describe("PUT /api/tasks/:id", () => {
  it("US-01 AC4: updates only the sent field and keeps the others", async () => {
    const task = await createTask({ title: "Old title", assignee: "Lan" });

    const res = await request(app).put(`/api/tasks/${task.id}`).send({ title: "New title" });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: task.id, title: "New title", assignee: "Lan" });
    const saved = await prisma.task.findUnique({ where: { id: task.id } });
    expect(saved).toMatchObject({ title: "New title", assignee: "Lan", status: "todo" });
  });

  it("US-03 AC2: returns 400 for an unknown status and keeps the old status", async () => {
    const task = await createTask({ title: "Code API", status: "in_progress" });

    const res = await request(app).put(`/api/tasks/${task.id}`).send({ status: "blocked" });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/status/i);
    const saved = await prisma.task.findUnique({ where: { id: task.id } });
    expect(saved?.status).toBe("in_progress");
  });

  it("returns 404 when the task does not exist", async () => {
    const res = await request(app).put("/api/tasks/999999").send({ title: "x" });

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Task not found" });
  });
});

describe("DELETE /api/tasks/:id", () => {
  it("US-01 AC5: deletes the task (204), then GET returns 404", async () => {
    const keep = await createTask({ title: "Keep me" });
    const task = await createTask({ title: "Delete me" });

    const res = await request(app).delete(`/api/tasks/${task.id}`);

    expect(res.status).toBe(204);
    expect((await request(app).get(`/api/tasks/${task.id}`)).status).toBe(404);
    expect(await prisma.task.findUnique({ where: { id: keep.id } })).not.toBeNull();
    expect(await prisma.task.count()).toBe(1);
  });

  it("returns 404 when deleting a task that does not exist", async () => {
    const res = await request(app).delete("/api/tasks/999999");

    expect(res.status).toBe(404);
  });
});
