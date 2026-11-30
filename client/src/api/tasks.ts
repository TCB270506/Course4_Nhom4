export type TaskStatus = "todo" | "in_progress" | "done";

export interface Task {
  id: number;
  title: string;
  assignee: string | null;
  dueDate: string | null; // ISO string from the API
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}

export interface TaskInput {
  title?: string;
  assignee?: string | null;
  dueDate?: string | null; // YYYY-MM-DD, or "" / null to clear
  status?: TaskStatus;
}

export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: "To do",
  in_progress: "In progress",
  done: "Done",
};

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = (await res.json()) as { error?: string };
      if (body.error) message = body.error;
    } catch {
      // response had no JSON body
    }
    throw new Error(message);
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

export const listTasks = () => request<Task[]>("/api/tasks");

export const createTask = (input: TaskInput) =>
  request<Task>("/api/tasks", { method: "POST", body: JSON.stringify(input) });

export const updateTask = (id: number, input: TaskInput) =>
  request<Task>(`/api/tasks/${id}`, { method: "PUT", body: JSON.stringify(input) });

export const deleteTask = (id: number) =>
  request<void>(`/api/tasks/${id}`, { method: "DELETE" });
