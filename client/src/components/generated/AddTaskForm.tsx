import { useId, useRef, useState, type FormEvent } from 'react'
import type { Member, TaskInput } from './types'
import { PlusIcon } from './Icons'
import { fieldClass, labelClass, primaryButtonClass } from './formStyles'

interface AddTaskFormProps {
  members: Member[]
  onAdd: (input: TaskInput) => void
}

export function AddTaskForm({ members, onAdd }: AddTaskFormProps) {
  const id = useId()
  const [title, setTitle] = useState('')
  const [assigneeId, setAssigneeId] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [error, setError] = useState<string | null>(null)
  const titleRef = useRef<HTMLInputElement>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) {
      setError('Vui lòng nhập tiêu đề task.')
      titleRef.current?.focus()
      return
    }
    onAdd({ title: trimmed, assigneeId: assigneeId || null, dueDate: dueDate || null })
    setTitle('')
    setAssigneeId('')
    setDueDate('')
    setError(null)
    titleRef.current?.focus()
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby={`${id}-heading`}
      className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"
    >
      <h2 id={`${id}-heading`} className="text-base font-semibold text-slate-900">
        Add task
      </h2>

      <div className="grid grid-cols-2 gap-x-3 gap-y-4 md:grid-cols-[minmax(0,1fr)_11rem_10rem_auto] md:items-start">
        <div className="col-span-2 flex flex-col gap-1.5 md:col-span-1">
          <div className="flex items-baseline justify-between gap-2">
            <label htmlFor={`${id}-title`} className={labelClass}>
              Title
            </label>
            <span className="text-xs text-slate-500">Bắt buộc</span>
          </div>
          <input
            ref={titleRef}
            id={`${id}-title`}
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value)
              if (error) setError(null)
            }}
            placeholder="VD: Vẽ wireframe màn hình đăng nhập"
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
            Assignee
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
            Due date
          </label>
          <input
            id={`${id}-due`}
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className={fieldClass}
          />
        </div>

        <div className="col-span-2 flex flex-col md:col-span-1 md:pt-7">
          <button type="submit" className={primaryButtonClass}>
            <PlusIcon />
            Add
          </button>
        </div>
      </div>
    </form>
  )
}
