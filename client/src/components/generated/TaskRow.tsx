import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import type { Member, Task, TaskInput, TaskStatus } from './types'
import { formatDueDate, initials, isOverdue } from './taskUtils'
import { StatusSelect } from './StatusSelect'
import { CalendarIcon, PencilIcon, TrashIcon } from './Icons'
import {
  fieldClass,
  ghostButtonClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from './formStyles'

export const ROW_GRID =
  'md:grid md:grid-cols-[minmax(0,1fr)_9.5rem_10rem_7.5rem_8.5rem] md:items-center md:gap-4'

interface TaskRowProps {
  task: Task
  members: Member[]
  todayISO: string
  isNew: boolean
  onStatusChange: (id: string, status: TaskStatus) => void
  onSave: (id: string, input: TaskInput) => void
  onRequestDelete: (task: Task) => void
}

export function TaskRow({
  task,
  members,
  todayISO,
  isNew,
  onStatusChange,
  onSave,
  onRequestDelete,
}: TaskRowProps) {
  const [editing, setEditing] = useState(false)
  const editButtonRef = useRef<HTMLButtonElement>(null)
  const wasEditing = useRef(false)

  useEffect(() => {
    if (wasEditing.current && !editing) editButtonRef.current?.focus()
    wasEditing.current = editing
  }, [editing])

  if (editing) {
    return (
      <li className="bg-slate-50 px-4 py-4 sm:px-5">
        <TaskEditForm
          task={task}
          members={members}
          onCancel={() => setEditing(false)}
          onSave={(input) => {
            onSave(task.id, input)
            setEditing(false)
          }}
        />
      </li>
    )
  }

  const assignee = members.find((m) => m.id === task.assigneeId)
  const overdue = isOverdue(task, todayISO)

  return (
    <li
      className={`flex flex-col gap-3 px-4 py-4 transition-colors duration-700 sm:px-5 md:py-3 ${ROW_GRID} ${
        isNew ? 'bg-teal-50' : overdue ? 'bg-red-50/60' : ''
      }`}
    >
      <p className="min-w-0 leading-snug font-medium text-pretty text-slate-900">{task.title}</p>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm md:contents">
        <div className="flex min-w-0 items-center gap-2">
          <span className="sr-only">Người làm:</span>
          {assignee ? (
            <>
              <span
                aria-hidden="true"
                className="flex size-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[0.625rem] font-semibold text-slate-600"
              >
                {initials(assignee.name)}
              </span>
              <span className="truncate text-slate-700">{assignee.name}</span>
            </>
          ) : (
            <>
              <span
                aria-hidden="true"
                className="size-6 shrink-0 rounded-full border border-dashed border-slate-300"
              />
              <span className="text-slate-400 italic">Chưa giao</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <CalendarIcon
            className={`size-4 shrink-0 md:hidden ${overdue ? 'text-red-600' : 'text-slate-400'}`}
          />
          <span className="sr-only">Hạn:</span>
          <span
            className={`tabular-nums ${overdue ? 'font-semibold text-red-700' : 'text-slate-600'}`}
          >
            {formatDueDate(task.dueDate)}
          </span>
          {overdue && (
            <span className="rounded-full bg-red-600 px-2 py-0.5 whitespace-nowrap text-[0.6875rem] font-semibold text-white">
              Quá hạn
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 md:contents">
        <StatusSelect
          value={task.status}
          onChange={(status) => onStatusChange(task.id, status)}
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
            onClick={() => onRequestDelete(task)}
            className={`${ghostButtonClass} hover:bg-red-50 hover:text-red-700`}
          >
            <TrashIcon className="size-3.5" />
            Delete
          </button>
        </div>
      </div>
    </li>
  )
}

interface TaskEditFormProps {
  task: Task
  members: Member[]
  onSave: (input: TaskInput) => void
  onCancel: () => void
}

function TaskEditForm({ task, members, onSave, onCancel }: TaskEditFormProps) {
  const id = useId()
  const [title, setTitle] = useState(task.title)
  const [assigneeId, setAssigneeId] = useState(task.assigneeId ?? '')
  const [dueDate, setDueDate] = useState(task.dueDate ?? '')
  const [error, setError] = useState<string | null>(null)
  const titleRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    titleRef.current?.focus()
    titleRef.current?.select()
  }, [])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) {
      setError('Tên task không được để trống.')
      titleRef.current?.focus()
      return
    }
    onSave({ title: trimmed, assigneeId: assigneeId || null, dueDate: dueDate || null })
  }

  function handleKeyDown(event: KeyboardEvent<HTMLFormElement>) {
    if (event.key === 'Escape') {
      event.preventDefault()
      onCancel()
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
          onChange={(e) => {
            setTitle(e.target.value)
            if (error) setError(null)
          }}
          required
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={fieldClass}
        />
        {error && (
          <p id={`${id}-error`} className="text-sm text-red-700">
            {error}
          </p>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor={`${id}-assignee`} className={labelClass}>
          Assigned to
        </label>
        <select
          id={`${id}-assignee`}
          value={assigneeId}
          onChange={(e) => setAssigneeId(e.target.value)}
          className={fieldClass}
        >
          <option value="">Chưa giao</option>
          {members.map((member) => (
            <option key={member.id} value={member.id}>
              {member.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor={`${id}-due`} className={labelClass}>
          Deadline
        </label>
        <input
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
        <button type="submit" className={primaryButtonClass}>
          Save
        </button>
      </div>
    </form>
  )
}
