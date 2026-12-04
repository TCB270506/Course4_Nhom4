export type TaskStatus = 'todo' | 'in_progress' | 'done'

export interface Member {
  id: string
  name: string
  isLeader?: boolean
}

export interface Task {
  id: string
  title: string
  /** null = "Chưa giao" */
  assigneeId: string | null
  /** ISO date (yyyy-mm-dd) or null = "—" */
  dueDate: string | null
  status: TaskStatus
}

export type TaskInput = Pick<Task, 'title' | 'assigneeId' | 'dueDate'>
