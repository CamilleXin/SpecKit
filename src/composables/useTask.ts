import { computed } from 'vue'
import { Task, TaskInput, Priority, FilterType, SortType, SortOrder, TaskStats } from '../types/task'
import { useLocalStorage } from './useLocalStorage'

export function useTask() {
  const tasks = useLocalStorage<Task[]>('todo_tasks', [])
  
  // 生成唯一 ID
  const generateId = (): string => {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }

  // 创建任务
  const createTask = (taskInput: TaskInput): Task => {
    const now = new Date().toISOString()
    const maxOrder = tasks.value.length > 0 
      ? Math.max(...tasks.value.map(t => t.order))
      : -1
    
    const newTask: Task = {
      id: generateId(),
      title: taskInput.title,
      description: taskInput.description,
      completed: false,
      priority: taskInput.priority,
      order: maxOrder + 1,
      createdAt: now,
      updatedAt: now
    }
    
    tasks.value.push(newTask)
    return newTask
  }

  // 更新任务
  const updateTask = (id: string, updates: Partial<Task>): Task | null => {
    const index = tasks.value.findIndex(t => t.id === id)
    if (index === -1) return null
    
    tasks.value[index] = {
      ...tasks.value[index],
      ...updates,
      id: tasks.value[index].id,
      createdAt: tasks.value[index].createdAt,
      updatedAt: new Date().toISOString()
    }
    
    return tasks.value[index]
  }

  // 删除任务
  const deleteTask = (id: string): boolean => {
    const index = tasks.value.findIndex(t => t.id === id)
    if (index === -1) return false
    
    tasks.value.splice(index, 1)
    return true
  }

  // 切换完成状态
  const toggleTaskCompleted = (id: string): Task | null => {
    const task = tasks.value.find(t => t.id === id)
    if (!task) return null
    
    return updateTask(id, { completed: !task.completed })
  }

  // 更新任务顺序
  const reorderTasks = (newOrder: Task[]): void => {
    newOrder.forEach((task, index) => {
      task.order = index
    })
    tasks.value = newOrder
  }

  // 筛选任务
  const filterTasks = (filter: FilterType): Task[] => {
    switch (filter) {
      case 'completed':
        return tasks.value.filter(t => t.completed)
      case 'incomplete':
        return tasks.value.filter(t => !t.completed)
      default:
        return tasks.value
    }
  }

  // 按优先级筛选
  const filterByPriority = (priority: Priority | 'all'): Task[] => {
    if (priority === 'all') return tasks.value
    return tasks.value.filter(t => t.priority === priority)
  }

  // 排序任务
  const sortTasks = (taskList: Task[], sortBy: SortType, order: SortOrder): Task[] => {
    const sorted = [...taskList]
    
    sorted.sort((a, b) => {
      let comparison = 0
      
      switch (sortBy) {
        case 'createdAt':
          comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          break
        case 'updatedAt':
          comparison = new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime()
          break
        case 'priority':
          const priorityOrder = { high: 3, medium: 2, low: 1 }
          comparison = priorityOrder[a.priority] - priorityOrder[b.priority]
          break
        case 'status':
          comparison = (a.completed ? 1 : 0) - (b.completed ? 1 : 0)
          break
      }
      
      return order === 'asc' ? comparison : -comparison
    })
    
    return sorted
  }

  // 统计数据
  const stats = computed<TaskStats>(() => ({
    total: tasks.value.length,
    completed: tasks.value.filter(t => t.completed).length,
    incomplete: tasks.value.filter(t => !t.completed).length,
    highPriority: tasks.value.filter(t => t.priority === Priority.HIGH && !t.completed).length
  }))

  return {
    tasks,
    createTask,
    updateTask,
    deleteTask,
    toggleTaskCompleted,
    reorderTasks,
    filterTasks,
    filterByPriority,
    sortTasks,
    stats
  }
}
