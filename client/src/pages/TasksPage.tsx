import { useEffect, useState, type FormEvent } from "react";
import {
  STATUS_LABELS,
  createTask,
  deleteTask,
  listTasks,
  updateTask,
  type Task,
  type TaskStatus,
} from "../api/tasks";
import { NO_FILTERS, assigneeOptions, filterTasks, type TaskFilters } from "../lib/filterTasks";

interface Draft {
  title: string;
  assignee: string;
  dueDate: string; // YYYY-MM-DD or ""
  status: TaskStatus;
}

const EMPTY_DRAFT: Draft = { title: "", assignee: "", dueDate: "", status: "todo" };

const toDraft = (t: Task): Draft => ({
  title: t.title,
  assignee: t.assignee ?? "",
  dueDate: t.dueDate ? t.dueDate.slice(0, 10) : "",
  status: t.status,
});

const formatDate = (iso: string | null) => {
  if (!iso) return "—";
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
};

export function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [newTask, setNewTask] = useState<Draft>(EMPTY_DRAFT);
  const [createError, setCreateError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState<Draft>(EMPTY_DRAFT);
  const [editError, setEditError] = useState<string | null>(null);

  // US-04: filters apply to the list already loaded (no extra request)
  const [filters, setFilters] = useState<TaskFilters>(NO_FILTERS);
  const visibleTasks = filterTasks(tasks, filters);
  const filtersActive = filters.assignee !== "" || filters.status !== "";

  useEffect(() => {
    listTasks()
      .then(setTasks)
      .catch((e: Error) => setLoadError(e.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!newTask.title.trim()) {
      setCreateError("Title is required"); // no request is sent (US-01 AC2)
      return;
    }
    try {
      const created = await createTask(newTask);
      setTasks((prev) => [created, ...prev]);
      setNewTask(EMPTY_DRAFT);
      setCreateError(null);
    } catch (err) {
      setCreateError((err as Error).message);
    }
  }

  function startEdit(task: Task) {
    setEditingId(task.id);
    setEditDraft(toDraft(task));
    setEditError(null);
  }

  async function handleSave(id: number) {
    if (!editDraft.title.trim()) {
      setEditError("Title is required");
      return;
    }
    try {
      const updated = await updateTask(id, editDraft);
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
      setEditingId(null);
    } catch (err) {
      setEditError((err as Error).message);
    }
  }

  async function handleDelete(task: Task) {
    if (!window.confirm(`Delete task "${task.title}"?`)) return;
    try {
      await deleteTask(task.id);
      setTasks((prev) => prev.filter((t) => t.id !== task.id));
    } catch (err) {
      alert((err as Error).message);
    }
  }

  return (
    <main className="page">
      <h1>TeamTask</h1>
      <p className="subtitle">Ai đang làm gì, hạn khi nào – cho nhóm đồ án.</p>

      <form className="card" onSubmit={handleCreate} noValidate>
        <h2>Thêm task</h2>
        <div className="fields">
          <label>
            Title *
            <input
              value={newTask.title}
              onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
              placeholder="VD: Viết PRD"
              maxLength={120}
            />
          </label>
          <label>
            Assignee
            <input
              value={newTask.assignee}
              onChange={(e) => setNewTask({ ...newTask, assignee: e.target.value })}
              placeholder="VD: Lan"
              maxLength={50}
            />
          </label>
          <label>
            Due date
            <input
              type="date"
              value={newTask.dueDate}
              onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
            />
          </label>
          <button type="submit">Add</button>
        </div>
        {createError && (
          <p className="error" role="alert">
            {createError}
          </p>
        )}
      </form>

      <section className="card">
        <h2>Tasks ({visibleTasks.length})</h2>
        <div className="filters">
          <label>
            Filter by assignee
            <select
              value={filters.assignee}
              onChange={(e) => setFilters({ ...filters, assignee: e.target.value })}
            >
              <option value="">All</option>
              {assigneeOptions(tasks).map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Filter by status
            <select
              value={filters.status}
              onChange={(e) =>
                setFilters({ ...filters, status: e.target.value as TaskStatus | "" })
              }
            >
              <option value="">All</option>
              {Object.entries(STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="secondary"
            onClick={() => setFilters(NO_FILTERS)}
            disabled={!filtersActive}
          >
            Clear filters
          </button>
        </div>
        {loading && <p>Loading…</p>}
        {loadError && (
          <p className="error" role="alert">
            Không tải được danh sách: {loadError}
          </p>
        )}
        {!loading && !loadError && tasks.length === 0 && (
          <p className="muted">Chưa có task nào.</p>
        )}
        {tasks.length > 0 && visibleTasks.length === 0 && (
          <p className="muted">Không có task nào khớp bộ lọc.</p>
        )}

        <ul className="task-list">
          {visibleTasks.map((task) =>
            editingId === task.id ? (
              <li key={task.id} className="task editing">
                <div className="fields">
                  <input
                    aria-label="Title"
                    value={editDraft.title}
                    onChange={(e) => setEditDraft({ ...editDraft, title: e.target.value })}
                    maxLength={120}
                  />
                  <input
                    aria-label="Assignee"
                    value={editDraft.assignee}
                    onChange={(e) => setEditDraft({ ...editDraft, assignee: e.target.value })}
                    placeholder="Assignee"
                    maxLength={50}
                  />
                  <input
                    aria-label="Due date"
                    type="date"
                    value={editDraft.dueDate}
                    onChange={(e) => setEditDraft({ ...editDraft, dueDate: e.target.value })}
                  />
                  <select
                    aria-label="Status"
                    value={editDraft.status}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, status: e.target.value as TaskStatus })
                    }
                  >
                    {Object.entries(STATUS_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="actions">
                  <button onClick={() => handleSave(task.id)}>Save</button>
                  <button className="secondary" onClick={() => setEditingId(null)}>
                    Cancel
                  </button>
                </div>
                {editError && (
                  <p className="error" role="alert">
                    {editError}
                  </p>
                )}
              </li>
            ) : (
              <li key={task.id} className="task">
                <div className="info">
                  <strong>{task.title}</strong>
                  <span className="meta">
                    {task.assignee ?? "Chưa giao"} · Hạn: {formatDate(task.dueDate)}
                  </span>
                </div>
                <span className={`status status-${task.status}`}>
                  {STATUS_LABELS[task.status]}
                </span>
                <div className="actions">
                  <button className="secondary" onClick={() => startEdit(task)}>
                    Edit
                  </button>
                  <button className="danger" onClick={() => handleDelete(task)}>
                    Delete
                  </button>
                </div>
              </li>
            ),
          )}
        </ul>
      </section>
    </main>
  );
}
