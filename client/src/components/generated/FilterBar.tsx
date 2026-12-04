import { useId } from "react";
import type { TaskStatus } from "../../api/tasks";
import type { TaskFilters } from "../../lib/filterTasks";
import { STATUS_OPTIONS } from "./taskUtils";
import { fieldClass, labelClass, secondaryButtonClass } from "./formStyles";

interface FilterBarProps {
  assigneeOptions: string[];
  filters: TaskFilters;
  onChange: (filters: TaskFilters) => void;
  onClear: () => void;
}

/** US-04: filter by assignee and status, clear both. */
export function FilterBar({ assigneeOptions, filters, onChange, onClear }: FilterBarProps) {
  const id = useId();
  const hasFilters = filters.assignee !== "" || filters.status !== "";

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
          value={filters.assignee}
          onChange={(e) => onChange({ ...filters, assignee: e.target.value })}
          className={fieldClass}
        >
          <option value="">All</option>
          {assigneeOptions.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor={`${id}-status`} className={labelClass}>
          Filter by status
        </label>
        <select
          id={`${id}-status`}
          value={filters.status}
          onChange={(e) => onChange({ ...filters, status: e.target.value as TaskStatus | "" })}
          className={fieldClass}
        >
          <option value="">All</option>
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
  );
}
