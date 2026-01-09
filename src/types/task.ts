export enum Priority {
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low'
}

export interface Task {
  id: string
  title: string
  description?: string
  completed: boolean
  priority: Priority
  order: number
  createdAt: string
  updatedAt: string
}

export interface TaskInput {
  title: string
  description?: string
  priority: Priority
}

export type FilterType = 'all' | 'incomplete' | 'completed'
export type SortType = 'createdAt' | 'updatedAt' | 'priority' | 'status'
export type SortOrder = 'asc' | 'desc'

export interface TaskStats {
  total: number
  completed: number
  incomplete: number
  highPriority: number
}
