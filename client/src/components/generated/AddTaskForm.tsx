import { useId, useRef, useState, type FormEvent } from "react";
import type { TaskInput } from "../../api/tasks";
import { PlusIcon } from "./Icons";
import { errorTextClass, fieldClass, labelClass, primaryButtonClass } from "./formStyles";

interface AddTaskFormProps {
  /** Existing assignee names, offered as suggestions (assignee is free text until US-06). */
  assigneeSuggestions: string[];
  /** Creates the task through the API; throws with the API error message on failure. */
  onAdd: (input: TaskInput) => Promise<void>;
}

/** US-01 / US-02: add a task with optional assignee and due date. */
export function AddTaskForm({ assigneeSuggestions, onAdd }: AddTaskFormProps) {
  const id = useId();
  const [title, setTitle] = useState("");
  const [assignee, setAssignee] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);
  const dueRef = useRef<HTMLInputElement>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError("Title is required"); // no request is sent (US-01 AC2)
      titleRef.current?.focus();
      return;
    }
    // An impossible date (e.g. 31/02) gives value "" – do not treat it as "no due date".
    if (dueRef.current?.validity.badInput) {
      setError("Due date is not a valid date");
      dueRef.current.focus();
      return;
    }
    setSaving(true);
    try {
      await onAdd({ title: trimmed, assignee: assignee.trim() || null, dueDate: dueDate || null });
      setTitle("");
      setAssignee("");
      setDueDate("");
      setError(null);
      titleRef.current?.focus();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby={`${id}-heading`}
      className="flex flex-col gap-4 rounded-lg border border-gray-200 bg-white p-4 sm:p-5"
    >
      <h2 id={`${id}-heading`} className="text-h2 font-semibold text-gray-900">
        Add task
      </h2>

      <div className="grid grid-cols-2 gap-x-3 gap-y-4 md:grid-cols-[minmax(0,1fr)_11rem_10rem_auto] md:items-start">
        <div className="col-span-2 flex flex-col gap-1.5 md:col-span-1">
          <div className="flex items-baseline justify-between gap-2">
            <label htmlFor={`${id}-title`} className={labelClass}>
              Title
            </label>
            <span aria-hidden="true" className="text-caption text-gray-500">
              Bắt buộc
            </span>
          </div>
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
            placeholder="VD: Vẽ wireframe màn hình đăng nhập"
            required
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            className={fieldClass}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor={`${id}-assignee`} className={labelClass}>
            Assignee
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
            Due date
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

        <div className="col-span-2 flex flex-col md:col-span-1 md:pt-7">
          <button type="submit" disabled={saving} className={primaryButtonClass}>
            <PlusIcon />
            Add
          </button>
        </div>
      </div>

      {error && (
        <p id={`${id}-error`} role="alert" className={errorTextClass}>
          {error}
        </p>
      )}
    </form>
  );
}
