import type { TaskStatus } from "../../api/tasks";
import { STATUS_OPTIONS, STATUS_STYLES } from "./taskUtils";
import { ChevronDownIcon } from "./Icons";

interface StatusSelectProps {
  value: TaskStatus;
  onChange: (status: TaskStatus) => void;
  ariaLabel: string;
  disabled?: boolean;
}

/** US-03: change the status directly on the row. */
export function StatusSelect({ value, onChange, ariaLabel, disabled }: StatusSelectProps) {
  return (
    <div className="relative inline-flex w-fit justify-self-start">
      <select
        aria-label={ariaLabel}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value as TaskStatus)}
        className={`h-9 cursor-pointer appearance-none rounded-full py-0 pr-8 pl-3 text-caption font-semibold ring-1 ring-inset transition-colors disabled:cursor-wait ${STATUS_STYLES[value]}`}
      >
        {STATUS_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2" />
    </div>
  );
}
