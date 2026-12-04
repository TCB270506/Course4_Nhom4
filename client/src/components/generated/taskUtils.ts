import { STATUS_LABELS, type Task, type TaskStatus } from "../../api/tasks";

export const STATUS_OPTIONS = (Object.keys(STATUS_LABELS) as TaskStatus[]).map((value) => ({
  value,
  label: STATUS_LABELS[value],
}));

export const STATUS_STYLES: Record<TaskStatus, string> = {
  todo: "bg-gray-100 text-gray-900 ring-gray-500",
  in_progress: "bg-warning-bg text-gray-900 ring-accent",
  done: "bg-success-bg text-success ring-success",
};

/** Local date as YYYY-MM-DD. */
export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** API date (ISO string or YYYY-MM-DD) -> dd/mm/yyyy, or "—" when there is no due date. */
export function formatDueDate(iso: string | null): string {
  if (!iso) return "—";
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}

/** Overdue = has a due date before today and is not Done. */
export function isOverdue(task: Pick<Task, "dueDate" | "status">, todayISO: string): boolean {
  return task.dueDate !== null && task.status !== "done" && task.dueDate.slice(0, 10) < todayISO;
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
