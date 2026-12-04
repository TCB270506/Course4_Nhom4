import { useEffect, useId, useRef } from 'react'
import type { Task } from './types'
import { secondaryButtonClass } from './formStyles'

interface ConfirmDeleteDialogProps {
  task: Task | null
  onConfirm: (task: Task) => void
  onCancel: () => void
}

export function ConfirmDeleteDialog({ task, onConfirm, onCancel }: ConfirmDeleteDialogProps) {
  const id = useId()
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (task && !dialog.open) dialog.showModal()
    if (!task && dialog.open) dialog.close()
  }, [task])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-desc`}
      onCancel={(e) => {
        e.preventDefault()
        onCancel()
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onCancel()
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-white p-0 text-slate-900 shadow-xl backdrop:bg-slate-900/40"
    >
      {task && (
        <div className="flex flex-col gap-5 p-5">
          <div className="flex flex-col gap-2">
            <h2 id={`${id}-title`} className="text-lg font-semibold">
              Xóa task này?
            </h2>
            <p id={`${id}-desc`} className="text-sm leading-relaxed text-slate-600">
              <span className="font-medium text-slate-900">{`“${task.title}”`}</span> sẽ bị xóa
              khỏi danh sách của nhóm. Không thể hoàn tác.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button type="button" autoFocus onClick={onCancel} className={secondaryButtonClass}>
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onConfirm(task)}
              className="inline-flex h-11 items-center justify-center rounded-xl bg-red-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 sm:h-10"
            >
              Delete
            </button>
          </div>
        </div>
      )}
    </dialog>
  )
}
