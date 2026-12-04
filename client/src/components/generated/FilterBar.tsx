import { useId } from 'react'
import type { Member, TaskStatus } from './types'
import { STATUS_OPTIONS, UNASSIGNED } from './taskUtils'
import { fieldClass, labelClass, secondaryButtonClass } from './formStyles'

interface FilterBarProps {
  members: Member[]
  assignee: string
  status: TaskStatus | ''
  onAssigneeChange: (value: string) => void
  onStatusChange: (value: TaskStatus | '') => void
  onClear: () => void
}

export function FilterBar({
  members,
  assignee,
  status,
  onAssigneeChange,
  onStatusChange,
  onClear,
}: FilterBarProps) {
  const id = useId()
  const hasFilters = assignee !== '' || status !== ''

  return (
    <section
      aria-label="Bộ lọc"
      className="grid grid-cols-2 gap-3 sm:grid-cols-[12rem_10rem_auto] sm:items-end"
    >
      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor={`${id}-assignee`} className={labelClass}>
          Filter by assignee
        </label>
        <select
          id={`${id}-assignee`}
          value={assignee}
          onChange={(e) => onAssigneeChange(e.target.value)}
          className={fieldClass}
        >
          <option value="">Tất cả</option>
          {members.map((member) => (
            <option key={member.id} value={member.id}>
              {member.name}
            </option>
          ))}
          <option value={UNASSIGNED}>Chưa giao</option>
        </select>
      </div>

      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor={`${id}-status`} className={labelClass}>
          Filter by status
        </label>
        <select
          id={`${id}-status`}
          value={status}
          onChange={(e) => onStatusChange(e.target.value as TaskStatus | '')}
          className={fieldClass}
        >
          <option value="">Tất cả</option>
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        onClick={onClear}
        disabled={!hasFilters}
        className={`${secondaryButtonClass} col-span-2 sm:col-span-1 sm:justify-self-start`}
      >
        Clear filters
      </button>
    </section>
  )
}
