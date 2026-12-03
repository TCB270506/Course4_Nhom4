import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Task } from "../api/tasks";
import { TasksPage } from "./TasksPage";

// Only the network (fetch) is mocked - the page and the api helpers run for real.
function mockFetch(tasks: Task[]) {
  return vi.spyOn(globalThis, "fetch").mockImplementation(async () => {
    return new Response(JSON.stringify(tasks), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  });
}

const task = (over: Partial<Task>): Task => ({
  id: 1,
  title: "Task",
  assignee: null,
  dueDate: null,
  status: "todo",
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
  ...over,
});

describe("TasksPage", () => {
  it("US-01 AC2: empty title shows 'Title is required' and sends no POST", async () => {
    const fetchMock = mockFetch([]);
    render(<TasksPage />);
    await screen.findByText("Chưa có task nào.");

    fireEvent.change(screen.getByLabelText(/title/i), { target: { value: "   " } });
    fireEvent.click(screen.getByRole("button", { name: "Add" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Title is required");
    const posts = fetchMock.mock.calls.filter(([, init]) => init?.method === "POST");
    expect(posts).toHaveLength(0);
  });

  it("US-02 AC1 + AC3: shows assignee and dd/mm/yyyy date, or 'Chưa giao' when unassigned", async () => {
    mockFetch([
      task({ id: 1, title: "Viết PRD", assignee: "Lan", dueDate: "2026-12-15T00:00:00.000Z" }),
      task({ id: 2, title: "Vẽ wireframe", assignee: null }),
    ]);
    render(<TasksPage />);

    const rows = await screen.findAllByRole("listitem");
    expect(rows[0]).toHaveTextContent("Lan · Hạn: 15/12/2026");
    expect(rows[1]).toHaveTextContent("Chưa giao");
  });
});
