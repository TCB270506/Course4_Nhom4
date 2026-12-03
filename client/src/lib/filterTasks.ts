import type { Task, TaskStatus } from "../api/tasks";

export interface TaskFilters {
  assignee: string; // "" = any assignee
  status: TaskStatus | ""; // "" = any status
}

export const NO_FILTERS: TaskFilters = { assignee: "", status: "" };

/** US-04: keep the tasks that match every active filter, in the original order. */
export function filterTasks(tasks: Task[], filters: TaskFilters): Task[] {
  return tasks.filter(
    (t) =>
      (filters.assignee === "" || t.assignee === filters.assignee) &&
      (filters.status === "" || t.status === filters.status),
  );
}

/** Distinct assignee names, sorted, for the filter dropdown (unassigned tasks are skipped). */
export function assigneeOptions(tasks: Task[]): string[] {
  const names = new Set<string>();
  for (const t of tasks) if (t.assignee) names.add(t.assignee);
  return [...names].sort((a, b) => a.localeCompare(b, "vi"));
}
