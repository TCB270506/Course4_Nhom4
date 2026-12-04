import type { Member, Task } from './types'

export const mockMembers: Member[] = [
  { id: 'm-lan', name: 'Nguyễn Thị Lan', isLeader: true },
  { id: 'm-minh', name: 'Trần Minh' },
  { id: 'm-hoa', name: 'Lê Hoa' },
  { id: 'm-duc', name: 'Phạm Đức' },
]

export const mockTasks: Task[] = [
  {
    id: 't-1',
    title: 'Viết tài liệu PRD và user story cho toàn bộ hệ thống',
    assigneeId: 'm-lan',
    dueDate: '2026-12-05',
    status: 'in_progress',
  },
  {
    id: 't-2',
    title: 'Thiết kế database',
    assigneeId: 'm-minh',
    dueDate: '2026-11-28',
    status: 'todo',
  },
  {
    id: 't-3',
    title: 'Dựng khung client React + Vite',
    assigneeId: 'm-hoa',
    dueDate: '2026-12-03',
    status: 'done',
  },
  {
    id: 't-4',
    title: 'Viết test E2E cho luồng tạo task',
    assigneeId: 'm-duc',
    dueDate: '2026-12-10',
    status: 'todo',
  },
  {
    id: 't-5',
    title: 'Chuẩn bị slide demo MVP',
    assigneeId: null,
    dueDate: null,
    status: 'todo',
  },
]

export function fetchMockTasks(delayMs = 600): Promise<Task[]> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(mockTasks.map((task) => ({ ...task }))), delayMs)
  })
}
