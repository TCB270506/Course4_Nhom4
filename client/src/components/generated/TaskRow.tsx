import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import type { Task, TaskInput, TaskStatus } from "../../api/tasks";
import { formatDueDate, initials, isOverdue } from "./taskUtils";
import { StatusSelect } from "./StatusSelect";
import { CalendarIcon, PencilIcon, TrashIcon } from "./Icons";
import {
  errorTextClass,
  fieldClass,
  ghostButtonClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "./formStyles";

export const ROW_GRID =
  "md:grid md:grid-cols-[minmax(0,1fr)_9.5rem_10rem_7.5rem_9rem] md:items-center md:gap-4";

interface TaskRowProps {
  task: Task;
  todayISO: string;
  isNew: boolean;
  assigneeSuggestions: string[];
  /** Each handler calls the API and throws with its error message on failure. */
  onStatusChange: (id: number, status: TaskStatus) => Promise<void>;
  onSave: (id: number, input: TaskInput) => Promise<void>;
  onDelete: (task: Task) => void;
}

export function TaskRow({
  task,
  todayISO,
  isNew,
  assigneeSuggestions,
  onStatusChange,
  onSave,
  onDelete,
}: TaskRowProps) {
  const [editing, setEditing] = useState(false);
  const [statusSaving, setStatusSaving] = useState(false);
  const [rowError, setRowError] = useState<string | null>(null);
  const editButtonRef = useRef<HTMLButtonElement>(null);
  const wasEditing = useRef(false);

  useEffect(() => {
    if (wasEditing.current && !editing) editButtonRef.current?.focus();
    wasEditing.current = editing;
  }, [editing]);

  if (editing) {
    return (
      <li className="bg-gray-50 px-4 py-4 sm:px-5">
        <TaskEditForm
          task={task}
          assigneeSuggestions={assigneeSuggestions}
          onCancel={() => setEditing(false)}
          onSave={async (input) => {
            await onSave(task.id, input);
            setEditing(false);
          }}
        />
      </li>
    );
  }

  async function changeStatus(status: TaskStatus) {
    setStatusSaving(true);
    setRowError(null);
    try {
      await onStatusChange(task.id, status);
    } catch (err) {
      setRowError((err as Error).message);
    } finally {
      setStatusSaving(false);
    }
  }

  const overdue = isOverdue(task, todayISO);

  return (
    <li
      className={`flex flex-col gap-3 px-4 py-4 transition-colors duration-700 sm:px-5 md:py-3 ${ROW_GRID} ${
        isNew ? "bg-primary/10" : overdue ? "bg-danger-bg" : ""
      }`}
    >
      <strong className="min-w-0 leading-snug font-medium text-pretty text-gray-900">
        {task.title}
      </strong>

      <div className="flex flex-wrap items-center gap-x-2 gap-y-2 text-small md:contents">
        <div className="flex min-w-0 items-center gap-2">
          <span className="sr-only">Người làm: </span>
          {task.assignee ? (
            <>
              <span
                aria-hidden="true"
                className="flex size-6 shrink-0 items-center justify-center rounded-full bg-gray-100 text-caption font-semibold text-gray-900"
              >
                {initials(task.assignee)}
              </span>
              <span className="truncate text-gray-900">{task.assignee}</span>
            </>
          ) : (
            <>
              <span
                aria-hidden="true"
                className="size-6 shrink-0 rounded-full border border-dashed border-gray-500"
              />
              <span className="text-gray-500 italic">Chưa giao</span>
            </>
          )}
        </div>

        <span aria-hidden="true" className="text-gray-500 md:hidden">
          {" · "}
        </span>

        <div className="flex items-center gap-2">
          <CalendarIcon
            className={`size-4 shrink-0 md:hidden ${overdue ? "text-danger" : "text-gray-500"}`}
          />
          <span className="sr-only">{"Hạn: "}</span>
          <span className={`tabular-nums ${overdue ? "font-semibold text-danger" : "text-gray-900"}`}>
            {formatDueDate(task.dueDate)}
          </span>
          {overdue && (
            <span className="rounded-full bg-danger px-2 py-0.5 text-caption font-semibold whitespace-nowrap text-white">
              Quá hạn
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 md:contents">
        <StatusSelect
          value={task.status}
          disabled={statusSaving}
          onChange={changeStatus}
          ariaLabel={`Status: ${task.title}`}
        />
        <div className="flex items-center gap-1 md:justify-end">
          <button
            ref={editButtonRef}
            type="button"
            onClick={() => setEditing(true)}
            className={ghostButtonClass}
          >
            <PencilIcon className="size-3.5" />
            Edit
          </button>
          <button
            type="button"
            onClick={() => onDelete(task)}
            className={`${ghostButtonClass} hover:bg-danger-bg hover:text-danger`}
          >
            <TrashIcon className="size-3.5" />
            Delete
          </button>
        </div>
      </div>

      {rowError && (
        <p role="alert" className={`${errorTextClass} md:col-span-5`}>
          {rowError}
        </p>
      )}
    </li>
  );
}

interface TaskEditFormProps {
  task: Task;
  assigneeSuggestions: string[];
  onSave: (input: TaskInput) => Promise<void>;
  onCancel: () => void;
}

function TaskEditForm({ task, assigneeSuggestions, onSave, onCancel }: TaskEditFormProps) {
  const id = useId();
  const [title, setTitle] = useState(task.title);
  const [assignee, setAssignee] = useState(task.assignee ?? "");
  const [dueDate, setDueDate] = useState(task.dueDate ? task.dueDate.slice(0, 10) : "");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);
  const dueRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    titleRef.current?.focus();
    titleRef.current?.select();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError("Title is required");
      titleRef.current?.focus();
      return;
    }
    if (dueRef.current?.validity.badInput) {
      setError("Due date is not a valid date");
      dueRef.current.focus();
      return;
    }
    setSaving(true);
    try {
      await onSave({ title: trimmed, assignee: assignee.trim() || null, dueDate: dueDate || null });
    } catch (err) {
      setError((err as Error).message);
      setSaving(false);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLFormElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      onCancel();
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      onKeyDown={handleKeyDown}
      noValidate
      aria-label={`Sửa task: ${task.title}`}
      className="grid grid-cols-2 gap-3 md:grid-cols-[minmax(0,1fr)_11rem_10rem_auto] md:items-end"
    >
      <div className="col-span-2 flex flex-col gap-1.5 md:col-span-1">
        <label htmlFor={`${id}-title`} className={labelClass}>
          Task name
        </label>
        <input
          ref={titleRef}
          id={`${id}-title`}
          type="text"
          value={title}
          maxLength={120}
          onChange={(e) => {
            setTitle(e.target.value);
            if (error) setError(null);
          }}
          required
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={fieldClass}
        />
      </div>

      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor={`${id}-assignee`} className={labelClass}>
          Assigned to
        </label>
        <input
          id={`${id}-assignee`}
          type="text"
          list={`${id}-assignees`}
          value={assignee}
          maxLength={50}
          onChange={(e) => setAssignee(e.target.value)}
          placeholder="Chưa giao"
          className={fieldClass}
        />
        <datalist id={`${id}-assignees`}>
          {assigneeSuggestions.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
      </div>

      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor={`${id}-due`} className={labelClass}>
          Deadline
        </label>
        <input
          ref={dueRef}
          id={`${id}-due`}
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className={fieldClass}
        />
      </div>

      <div className="col-span-2 grid grid-cols-2 gap-2 md:col-span-1 md:flex">
        <button type="button" onClick={onCancel} className={secondaryButtonClass}>
          Cancel
        </button>
        <button type="submit" disabled={saving} className={primaryButtonClass}>
          Save
        </button>
      </div>

      {error && (
        <p id={`${id}-error`} role="alert" className={`${errorTextClass} col-span-2 md:col-span-4`}>
          {error}
        </p>
      )}
    </form>
  );
}
