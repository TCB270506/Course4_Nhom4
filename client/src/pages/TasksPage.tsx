import { useEffect, useRef, useState } from "react";
import {
  createTask,
  deleteTask,
  listTasks,
  updateTask,
  type Task,
  type TaskInput,
  type TaskStatus,
} from "../api/tasks";
import { NO_FILTERS, assigneeOptions, filterTasks, type TaskFilters } from "../lib/filterTasks";
import { AddTaskForm } from "../components/generated/AddTaskForm";
import { FilterBar } from "../components/generated/FilterBar";
import { ROW_GRID, TaskRow } from "../components/generated/TaskRow";
import {
  TaskListEmpty,
  TaskListError,
  TaskListLoading,
} from "../components/generated/TaskListStates";
import { isOverdue, toISODate } from "../components/generated/taskUtils";

type LoadState = { kind: "loading" } | { kind: "error"; message: string } | { kind: "ready" };

/**
 * The only page. Holds the state and talks to the API (client/src/api/tasks.ts);
 * the components in components/generated/ (from v0, Lab 06) only render.
 */
export function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loadState, setLoadState] = useState<LoadState>({ kind: "loading" });
  const [reloadKey, setReloadKey] = useState(0);
  // US-04: filters apply to the list already loaded (no extra request)
  const [filters, setFilters] = useState<TaskFilters>(NO_FILTERS);
  const [newTaskId, setNewTaskId] = useState<number | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);

  const todayISO = toISODate(new Date());
  const visibleTasks = filterTasks(tasks, filters);
  const names = assigneeOptions(tasks);
  const filtersActive = filters.assignee !== "" || filters.status !== "";
  const overdueCount = visibleTasks.filter((t) => isOverdue(t, todayISO)).length;

  useEffect(() => {
    let cancelled = false;
    setLoadState({ kind: "loading" });
    listTasks()
      .then((data) => {
        if (cancelled) return;
        setTasks(data);
        setLoadState({ kind: "ready" });
      })
      .catch((e: Error) => {
        if (!cancelled) setLoadState({ kind: "error", message: e.message });
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  useEffect(() => {
    if (newTaskId === null) return;
    const timer = setTimeout(() => setNewTaskId(null), 1600);
    return () => clearTimeout(timer);
  }, [newTaskId]);

  async function handleAdd(input: TaskInput) {
    const created = await createTask(input);
    setTasks((prev) => [created, ...prev]); // newest first (US-01 AC1)
    setNewTaskId(created.id);
    setAnnouncement(`Đã thêm task “${created.title}”.`);
  }

  // US-03: row-level update sends only the changed field
  async function handleStatusChange(id: number, status: TaskStatus) {
    const updated = await updateTask(id, { status });
    setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
  }

  async function handleSave(id: number, input: TaskInput) {
    const updated = await updateTask(id, input);
    setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    setAnnouncement("Đã lưu thay đổi.");
  }

  async function handleDelete(task: Task) {
    if (!window.confirm(`Delete task "${task.title}"?`)) return;
    try {
      await deleteTask(task.id);
      setTasks((prev) => prev.filter((t) => t.id !== task.id));
      // Do not repeat the title here: the deleted task must disappear from the page completely.
      setAnnouncement(`Đã xóa 1 task. Còn ${tasks.length - 1} task.`);
      headingRef.current?.focus();
    } catch (err) {
      window.alert((err as Error).message);
    }
  }

  const ready = loadState.kind === "ready";

  return (
    <div className="min-h-dvh bg-gray-50 text-gray-900 antialiased">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center gap-2 px-4 py-3 sm:px-6">
          <span
            aria-hidden="true"
            className="flex size-7 items-center justify-center rounded-md bg-primary text-caption font-bold text-white"
          >
            TT
          </span>
          <span className="text-small font-semibold">TeamTask</span>
        </div>
      </header>

      <main className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
        <div className="flex flex-col gap-1">
          <h1 ref={headingRef} tabIndex={-1} className="text-h1 font-bold tracking-tight">
            {`Tasks (${visibleTasks.length})`}
          </h1>
          <p className="text-small text-gray-500">
            {ready && filtersActive
              ? `Đang lọc: ${visibleTasks.length} / ${tasks.length} task`
              : "Ai đang làm gì, hạn khi nào – cho nhóm đồ án."}
            {ready && overdueCount > 0 && (
              <span className="font-semibold text-danger">{` · ${overdueCount} quá hạn`}</span>
            )}
          </p>
        </div>

        <AddTaskForm assigneeSuggestions={names} onAdd={handleAdd} />

        <div className="flex flex-col gap-3">
          <FilterBar
            assigneeOptions={names}
            filters={filters}
            onChange={setFilters}
            onClear={() => setFilters(NO_FILTERS)}
          />

          <section
            aria-label="Danh sách task"
            aria-busy={loadState.kind === "loading"}
            className="overflow-hidden rounded-lg border border-gray-200 bg-white"
          >
            {ready && visibleTasks.length > 0 && (
              <div
                aria-hidden="true"
                className={`hidden border-b border-gray-200 px-5 py-2.5 text-caption font-medium tracking-wide text-gray-500 uppercase ${ROW_GRID}`}
              >
                <span>Task</span>
                <span>Người làm</span>
                <span>Hạn</span>
                <span>Trạng thái</span>
                <span className="text-right">Thao tác</span>
              </div>
            )}

            {loadState.kind === "loading" && <TaskListLoading />}
            {loadState.kind === "error" && (
              <TaskListError
                message={loadState.message}
                onRetry={() => setReloadKey((k) => k + 1)}
              />
            )}
            {ready && visibleTasks.length === 0 && (
              <TaskListEmpty filtered={filtersActive && tasks.length > 0} />
            )}
            {ready && visibleTasks.length > 0 && (
              <ul className="divide-y divide-gray-100">
                {visibleTasks.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    todayISO={todayISO}
                    isNew={task.id === newTaskId}
                    assigneeSuggestions={names}
                    onStatusChange={handleStatusChange}
                    onSave={handleSave}
                    onDelete={handleDelete}
                  />
                ))}
              </ul>
            )}
          </section>
        </div>
      </main>

      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}
