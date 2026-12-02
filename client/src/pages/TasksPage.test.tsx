import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Task } from "../api/tasks";
import { TasksPage } from "./TasksPage";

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

// Only the network (fetch) is mocked; the page and the api helpers are the real code.
function mockFetch(tasks: Task[]) {
  return vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValue(new Response(JSON.stringify(tasks), { status: 200 }));
}

describe("TasksPage", () => {
  it("US-01 AC2: empty title shows 'Title is required' and sends no request", async () => {
    const fetchMock = mockFetch([]);
    render(<TasksPage />);
    await screen.findByText("Chưa có task nào.");

    fireEvent.change(screen.getByLabelText(/Title/), { target: { value: "   " } });
    fireEvent.click(screen.getByRole("button", { name: "Add" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Title is required");
    expect(fetchMock).toHaveBeenCalledTimes(1); // only the initial GET /api/tasks
    expect(fetchMock).toHaveBeenCalledWith("/api/tasks", expect.anything());
  });

  it("US-02 AC1/AC3: shows assignee + dd/mm/yyyy date, and 'Chưa giao' when unassigned", async () => {
    mockFetch([
      task({ id: 1, title: "Viết báo cáo", assignee: "Lan", dueDate: "2026-12-15T00:00:00.000Z" }),
      task({ id: 2, title: "Làm slide" }),
    ]);
    render(<TasksPage />);

    const withOwner = (await screen.findByText("Viết báo cáo")).closest("li")!;
    expect(withOwner).toHaveTextContent("Lan · Hạn: 15/12/2026");
    const noOwner = screen.getByText("Làm slide").closest("li")!;
    expect(noOwner).toHaveTextContent("Chưa giao · Hạn: —");
  });
});
