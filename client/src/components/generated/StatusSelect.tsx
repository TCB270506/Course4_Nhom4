import type { TaskStatus } from './types'
import { STATUS_OPTIONS, STATUS_STYLES } from './taskUtils'
import { ChevronDownIcon } from './Icons'

interface StatusSelectProps {
  value: TaskStatus
  onChange: (status: TaskStatus) => void
  ariaLabel: string
}

export function StatusSelect({ value, onChange, ariaLabel }: StatusSelectProps) {
  return (
    <div className="relative inline-flex w-fit justify-self-start">
      <select
        aria-label={ariaLabel}
        value={value}
        onChange={(e) => onChange(e.target.value as TaskStatus)}
        className={`h-8 cursor-pointer appearance-none rounded-full py-0 pr-8 pl-3 text-xs font-semibold ring-1 ring-inset transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${STATUS_STYLES[value]}`}
      >
        {STATUS_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 opacity-70" />
    </div>
  )
}
