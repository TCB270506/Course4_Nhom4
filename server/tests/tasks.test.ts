import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { app } from "../src/app.js";
import { prisma } from "../src/db.js";

beforeEach(async () => {
  await prisma.task.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("US-01 – POST /api/tasks", () => {
  it("AC1: creates a task with status todo and saves it", async () => {
    const res = await request(app).post("/api/tasks").send({ title: "Viết PRD" });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ id: expect.any(Number), title: "Viết PRD", status: "todo" });
    const saved = await prisma.task.findUnique({ where: { id: res.body.id } });
    expect(saved?.title).toBe("Viết PRD");
  });

  it("AC3: returns 400 'Title is required' for an empty title and saves nothing", async () => {
    const res = await request(app).post("/api/tasks").send({ title: "" });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Title is required" });
    expect(await prisma.task.count()).toBe(0);
  });

  it("AC2/AC3: a title of only spaces is also rejected", async () => {
    const res = await request(app).post("/api/tasks").send({ title: "   " });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Title is required");
    expect(await prisma.task.count()).toBe(0);
  });
});

describe("US-01 – GET / PUT / DELETE /api/tasks/:id", () => {
  it("lists tasks newest first", async () => {
    await request(app).post("/api/tasks").send({ title: "Task cũ" });
    await request(app).post("/api/tasks").send({ title: "Task mới" });

    const res = await request(app).get("/api/tasks");

    expect(res.status).toBe(200);
    expect(res.body.map((t: { title: string }) => t.title)).toEqual(["Task mới", "Task cũ"]);
  });

  it("returns 404 'Task not found' for an unknown id", async () => {
    const res = await request(app).get("/api/tasks/999999");

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Task not found" });
  });

  it("AC4: PUT changes the title and the change is stored", async () => {
    const task = await prisma.task.create({ data: { title: "Vẽ ERD" } });

    const res = await request(app).put(`/api/tasks/${task.id}`).send({ title: "Vẽ ERD v2" });

    expect(res.status).toBe(200);
    expect(res.body.title).toBe("Vẽ ERD v2");
    const again = await request(app).get(`/api/tasks/${task.id}`);
    expect(again.body.title).toBe("Vẽ ERD v2");
  });

  it("PUT on an unknown id returns 404 and creates nothing", async () => {
    const res = await request(app).put("/api/tasks/999999").send({ title: "Ghost" });

    expect(res.status).toBe(404);
    expect(await prisma.task.count()).toBe(0);
  });

  it("AC5: DELETE removes the task and GET /api/tasks/:id then returns 404", async () => {
    const task = await prisma.task.create({ data: { title: "Chuẩn bị slide" } });
    const other = await prisma.task.create({ data: { title: "Giữ lại" } });

    const res = await request(app).delete(`/api/tasks/${task.id}`);

    expect(res.status).toBe(204);
    const after = await request(app).get(`/api/tasks/${task.id}`);
    expect(after.status).toBe(404);
    expect(await prisma.task.count()).toBe(1); // only the deleted task is gone
    expect(await prisma.task.findUnique({ where: { id: other.id } })).not.toBeNull();
  });
});

describe("US-02 – assignee and due date", () => {
  it("AC1: stores assignee 'Lan' and due date 2026-12-15", async () => {
    const res = await request(app)
      .post("/api/tasks")
      .send({ title: "Viết báo cáo", assignee: "Lan", dueDate: "2026-12-15" });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ assignee: "Lan", dueDate: "2026-12-15T00:00:00.000Z" });
  });

  it("AC2: rejects an impossible due date (31/02) with 'Due date is invalid'", async () => {
    const res = await request(app)
      .post("/api/tasks")
      .send({ title: "Nộp đồ án", assignee: "Minh", dueDate: "2026-02-31" });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Due date is invalid" });
    expect(await prisma.task.count()).toBe(0);
  });

  it("AC2: PUT with a malformed due date keeps the old value", async () => {
    const task = await prisma.task.create({
      data: { title: "Họp nhóm", dueDate: new Date("2026-12-20T00:00:00.000Z") },
    });

    const res = await request(app).put(`/api/tasks/${task.id}`).send({ dueDate: "20/12/2026" });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Due date is invalid");
    const saved = await prisma.task.findUnique({ where: { id: task.id } });
    expect(saved?.dueDate?.toISOString()).toBe("2026-12-20T00:00:00.000Z");
  });

  it("AC3: an empty assignee is stored as null (shown as 'Chưa giao')", async () => {
    const res = await request(app).post("/api/tasks").send({ title: "Test app", assignee: "  " });

    expect(res.status).toBe(201);
    expect(res.body.assignee).toBeNull();
  });
});

describe("US-03 – status validation", () => {
  it("AC2: PUT with an unknown status returns 400 and keeps the stored status", async () => {
    const task = await prisma.task.create({ data: { title: "Deploy", status: "in_progress" } });

    const res = await request(app).put(`/api/tasks/${task.id}`).send({ status: "later" });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/status/i);
    const saved = await prisma.task.findUnique({ where: { id: task.id } });
    expect(saved?.status).toBe("in_progress");
  });
});
