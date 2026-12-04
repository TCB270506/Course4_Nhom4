import { useEffect, useMemo, useRef, useState } from 'react'
import type { Member, Task, TaskInput, TaskStatus } from './types'
import { fetchMockTasks, mockMembers } from './mockTasks'
import { createId, isOverdue, toISODate, UNASSIGNED } from './taskUtils'
import { AddTaskForm } from './AddTaskForm'
import { FilterBar } from './FilterBar'
import { ROW_GRID, TaskRow } from './TaskRow'
import { ConfirmDeleteDialog } from './ConfirmDeleteDialog'
import { TaskListEmpty, TaskListError, TaskListLoading } from './TaskListStates'

type LoadState = 'loading' | 'error' | 'ready'

interface TasksScreenProps {
  loadTasks?: () => Promise<Task[]>
  members?: Member[]
  today?: Date
}

export function TasksScreen({
  loadTasks = fetchMockTasks,
  members = mockMembers,
  today,
}: TasksScreenProps) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loadState, setLoadState] = useState<LoadState>('loading')
  const [reloadKey, setReloadKey] = useState(0)
  const [assigneeFilter, setAssigneeFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState<TaskStatus | ''>('')
  const [pendingDelete, setPendingDelete] = useState<Task | null>(null)
  const [newTaskId, setNewTaskId] = useState<string | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const headingRef = useRef<HTMLHeadingElement>(null)

  const todayISO = toISODate(today ?? new Date())

  useEffect(() => {
    let cancelled = false
    setLoadState('loading')
    loadTasks()
      .then((data) => {
        if (cancelled) return
        setTasks(data)
        setLoadState('ready')
      })
      .catch(() => {
        if (!cancelled) setLoadState('error')
      })
    return () => {
      cancelled = true
    }
  }, [loadTasks, reloadKey])

  useEffect(() => {
    if (!newTaskId) return
    const timer = setTimeout(() => setNewTaskId(null), 1600)
    return () => clearTimeout(timer)
  }, [newTaskId])

  const visibleTasks = useMemo(
    () =>
      tasks.filter((task) => {
        if (assigneeFilter === UNASSIGNED && task.assigneeId !== null) return false
        if (assigneeFilter && assigneeFilter !== UNASSIGNED && task.assigneeId !== assigneeFilter)
          return false
        if (statusFilter && task.status !== statusFilter) return false
        return true
      }),
    [tasks, assigneeFilter, statusFilter],
  )

  const hasFilters = assigneeFilter !== '' || statusFilter !== ''
  const overdueCount = visibleTasks.filter((task) => isOverdue(task, todayISO)).length

  function addTask(input: TaskInput) {
    const task: Task = { id: createId(), status: 'todo', ...input }
    setTasks((prev) => [task, ...prev])
    setNewTaskId(task.id)
    setAnnouncement(`Đã thêm task “${task.title}”.`)
  }

  function updateStatus(id: string, status: TaskStatus) {
    setTasks((prev) => prev.map((task) => (task.id === id ? { ...task, status } : task)))
  }

  function saveTask(id: string, input: TaskInput) {
    setTasks((prev) => prev.map((task) => (task.id === id ? { ...task, ...input } : task)))
    setAnnouncement('Đã lưu thay đổi.')
  }

  function confirmDelete(task: Task) {
    setTasks((prev) => prev.filter((t) => t.id !== task.id))
    setPendingDelete(null)
    setAnnouncement(`Đã xóa task “${task.title}”.`)
    headingRef.current?.focus()
  }

  function clearFilters() {
    setAssigneeFilter('')
    setStatusFilter('')
  }

  return (
    <div className="min-h-dvh bg-slate-50 font-sans text-slate-900 antialiased">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <span className="flex items-center gap-2 text-sm font-semibold">
            <span
              aria-hidden="true"
              className="flex size-7 items-center justify-center rounded-lg bg-teal-700 text-xs font-bold text-white"
            >
              TT
            </span>
            TeamTask
          </span>
          <span className="text-xs text-slate-500">{members.length} thành viên</span>
        </div>
      </header>

      <main className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
        <div className="flex flex-col gap-1">
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="text-2xl font-bold tracking-tight text-balance focus:outline-none"
          >
            {`Tasks (${visibleTasks.length})`}
          </h1>
          <p className="text-sm text-slate-500">
            {loadState !== 'ready'
              ? 'Ai đang làm gì, đến hạn khi nào.'
              : hasFilters
                ? `Đang lọc: ${visibleTasks.length} / ${tasks.length} task`
                : 'Ai đang làm gì, đến hạn khi nào.'}
            {loadState === 'ready' && overdueCount > 0 && (
              <span className="font-semibold text-red-700">{` · ${overdueCount} quá hạn`}</span>
            )}
          </p>
        </div>

        <AddTaskForm members={members} onAdd={addTask} />

        <div className="flex flex-col gap-3">
          <FilterBar
            members={members}
            assignee={assigneeFilter}
            status={statusFilter}
            onAssigneeChange={setAssigneeFilter}
            onStatusChange={setStatusFilter}
            onClear={clearFilters}
          />

          <section
            aria-label="Danh sách task"
            aria-busy={loadState === 'loading'}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
          >
            {loadState === 'ready' && visibleTasks.length > 0 && (
              <div
                aria-hidden="true"
                className={`hidden border-b border-slate-200 px-5 py-2.5 text-xs font-medium tracking-wide text-slate-500 uppercase ${ROW_GRID}`}
              >
                <span>Task</span>
                <span>Người làm</span>
                <span>Hạn</span>
                <span>Trạng thái</span>
                <span className="text-right">Thao tác</span>
              </div>
            )}

            {loadState === 'loading' && <TaskListLoading />}
            {loadState === 'error' && <TaskListError onRetry={() => setReloadKey((k) => k + 1)} />}
            {loadState === 'ready' && visibleTasks.length === 0 && (
              <TaskListEmpty filtered={hasFilters && tasks.length > 0} />
            )}
            {loadState === 'ready' && visibleTasks.length > 0 && (
              <ul className="divide-y divide-slate-100">
                {visibleTasks.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    members={members}
                    todayISO={todayISO}
                    isNew={task.id === newTaskId}
                    onStatusChange={updateStatus}
                    onSave={saveTask}
                    onRequestDelete={setPendingDelete}
                  />
                ))}
              </ul>
            )}
          </section>
        </div>
      </main>

      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>

      <ConfirmDeleteDialog
        task={pendingDelete}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  )
}
