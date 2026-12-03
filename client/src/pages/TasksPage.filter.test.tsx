import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Task, TaskStatus } from "../api/tasks";
import { TasksPage } from "./TasksPage";

// US-04 component tests (written before the code - test-first).
// Only fetch is mocked; GET /api/tasks returns the 5 tasks below.
const task = (id: number, title: string, assignee: string, status: TaskStatus): Task => ({
  id,
  title,
  assignee,
  dueDate: null,
  status,
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
});

const TASKS: Task[] = [
  task(1, "Viết PRD", "Lan", "done"),
  task(2, "Vẽ wireframe", "Minh", "done"),
  task(3, "Thiết kế DB", "Lan", "in_progress"),
  task(4, "Code API", "Minh", "todo"),
  task(5, "Viết test", "Lan", "todo"),
];

async function renderPage() {
  vi.spyOn(globalThis, "fetch").mockImplementation(
    async () =>
      new Response(JSON.stringify(TASKS), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
  );
  render(<TasksPage />);
  await screen.findByText("Viết PRD");
}

const rowTitles = () =>
  screen.getAllByRole("listitem").map((li) => within(li).getByRole("strong").textContent);

describe("TasksPage filters (US-04)", () => {
  it("AC1: choosing assignee 'Lan' shows exactly Lan's 3 tasks", async () => {
    await renderPage();

    fireEvent.change(screen.getByLabelText("Filter by assignee"), { target: { value: "Lan" } });

    expect(rowTitles()).toEqual(["Viết PRD", "Thiết kế DB", "Viết test"]);
  });

  it("AC1: the assignee filter offers each assignee once", async () => {
    await renderPage();

    const select = screen.getByLabelText("Filter by assignee");
    const options = within(select).getAllByRole("option").map((o) => o.textContent);
    expect(options).toEqual(["All", "Lan", "Minh"]);
  });

  it("AC2: choosing status 'Done' shows only done tasks and the counter shows their number", async () => {
    await renderPage();

    fireEvent.change(screen.getByLabelText("Filter by status"), { target: { value: "done" } });

    expect(rowTitles()).toEqual(["Viết PRD", "Vẽ wireframe"]);
    expect(screen.getByRole("heading", { name: "Tasks (2)" })).toBeInTheDocument();
  });

  it("AC3: 'Clear filters' shows all tasks again and resets both selectors", async () => {
    await renderPage();
    fireEvent.change(screen.getByLabelText("Filter by assignee"), { target: { value: "Minh" } });
    fireEvent.change(screen.getByLabelText("Filter by status"), { target: { value: "todo" } });
    expect(rowTitles()).toEqual(["Code API"]);

    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));

    expect(rowTitles()).toHaveLength(5);
    expect(screen.getByRole("heading", { name: "Tasks (5)" })).toBeInTheDocument();
    expect(screen.getByLabelText("Filter by assignee")).toHaveValue("");
    expect(screen.getByLabelText("Filter by status")).toHaveValue("");
  });
});
