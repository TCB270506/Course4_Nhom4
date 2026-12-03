import { describe, expect, it } from "vitest";
import type { Task, TaskStatus } from "../api/tasks";
import { filterTasks } from "./filterTasks";

// US-04 unit tests for the pure filter rule (written before the code - test-first).
let nextId = 1;
const task = (assignee: string | null, status: TaskStatus = "todo"): Task => ({
  id: nextId++,
  title: `Task ${nextId}`,
  assignee,
  dueDate: null,
  status,
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
});

const hoa1 = task("Hoa", "done");
const hoa2 = task("Hoa", "todo");
const hoa3 = task("Hoa", "in_progress");
const tuan1 = task("Tuấn", "done");
const tuan2 = task("Tuấn", "todo");
const nobody = task(null, "done");
const all = [hoa1, hoa2, hoa3, tuan1, tuan2, nobody];

describe("filterTasks (US-04)", () => {
  it("AC1: assignee filter keeps exactly that person's tasks", () => {
    expect(filterTasks(all, { assignee: "Hoa", status: "" })).toEqual([hoa1, hoa2, hoa3]);
    expect(filterTasks(all, { assignee: "Tuấn", status: "" })).toEqual([tuan1, tuan2]);
  });

  it("AC2: status filter keeps only tasks with that status", () => {
    expect(filterTasks(all, { assignee: "", status: "done" })).toEqual([hoa1, tuan1, nobody]);
    expect(filterTasks(all, { assignee: "", status: "in_progress" })).toEqual([hoa3]);
  });

  it("AC1 + AC2: both filters together must both match", () => {
    expect(filterTasks(all, { assignee: "Tuấn", status: "todo" })).toEqual([tuan2]);
    expect(filterTasks(all, { assignee: "Hoa", status: "done" })).toEqual([hoa1]);
  });

  it("AC3: empty filters return every task, in the same order", () => {
    expect(filterTasks(all, { assignee: "", status: "" })).toEqual(all);
  });

  it("an assignee nobody has returns an empty list (not everything)", () => {
    expect(filterTasks(all, { assignee: "Khang", status: "" })).toEqual([]);
  });
});
