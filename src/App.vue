<template>
  <div id="app">
    <el-container>
      <el-header height="auto">
        <div class="header-content">
          <h1 class="app-title">
            <el-icon :size="32"><List /></el-icon>
            TODO 任务管理器
          </h1>
        </div>
      </el-header>
      
      <el-main>
        <div class="main-content">
          <!-- 统计信息 -->
          <TaskStats :stats="taskManager.stats.value" />
          
          <!-- 任务表单 -->
          <TaskForm
            :is-edit="isEditing"
            :edit-task="editingTask"
            @submit="handleCreateTask"
            @update="handleUpdateTask"
            @cancel="handleCancelEdit"
          />
          
          <!-- 筛选和排序 -->
          <TaskFilter
            :filter="currentFilter"
            :priority="currentPriority"
            :sort-by="currentSortBy"
            :sort-order="currentSortOrder"
            @filter-change="handleFilterChange"
            @priority-change="handlePriorityChange"
            @sort-change="handleSortChange"
          />
          
          <!-- 任务列表 -->
          <TaskList
            :tasks="displayedTasks"
            :draggable="isDraggable"
            @toggle-complete="handleToggleComplete"
            @edit="handleEditTask"
            @delete="handleDeleteTask"
            @reorder="handleReorderTasks"
            @create-first="scrollToForm"
          />
        </div>
      </el-main>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { List } from '@element-plus/icons-vue'
import TaskStats from './components/TaskStats.vue'
import TaskForm from './components/TaskForm.vue'
import TaskFilter from './components/TaskFilter.vue'
import TaskList from './components/TaskList.vue'
import { useTask } from './composables/useTask'
import type { Task, TaskInput, FilterType, Priority, SortType, SortOrder } from './types/task'

const taskManager = useTask()

// 筛选和排序状态
const currentFilter = ref<FilterType>('all')
const currentPriority = ref<Priority | 'all'>('all')
const currentSortBy = ref<SortType>('createdAt')
const currentSortOrder = ref<SortOrder>('desc')

// 编辑状态
const isEditing = ref(false)
const editingTask = ref<Task | null>(null)

// 计算显示的任务列表
const displayedTasks = computed(() => {
  let filtered = taskManager.filterTasks(currentFilter.value)
  
  if (currentPriority.value !== 'all') {
    filtered = filtered.filter(t => t.priority === currentPriority.value)
  }
  
  return taskManager.sortTasks(filtered, currentSortBy.value, currentSortOrder.value)
})

// 是否启用拖拽（仅在显示全部任务且按顺序排序时启用）
const isDraggable = computed(() => {
  return currentFilter.value === 'all' && 
         currentPriority.value === 'all' &&
         currentSortBy.value === 'createdAt'
})

// 任务操作
const handleCreateTask = (taskInput: TaskInput) => {
  taskManager.createTask(taskInput)
  ElMessage.success('任务创建成功')
}

const handleUpdateTask = (id: string, taskInput: TaskInput) => {
  taskManager.updateTask(id, taskInput)
  ElMessage.success('任务更新成功')
  handleCancelEdit()
}

const handleToggleComplete = (id: string) => {
  const task = taskManager.tasks.value.find(t => t.id === id)
  taskManager.toggleTaskCompleted(id)
  if (task?.completed) {
    ElMessage.info('任务标记为未完成')
  } else {
    ElMessage.success('任务已完成')
  }
}

const handleEditTask = (task: Task) => {
  isEditing.value = true
  editingTask.value = task
  scrollToForm()
}

const handleDeleteTask = (id: string) => {
  taskManager.deleteTask(id)
  ElMessage.success('任务删除成功')
}

const handleCancelEdit = () => {
  isEditing.value = false
  editingTask.value = null
}

const handleReorderTasks = (tasks: Task[]) => {
  taskManager.reorderTasks(tasks)
  ElMessage.success('任务顺序已更新')
}

// 筛选和排序
const handleFilterChange = (filter: FilterType) => {
  currentFilter.value = filter
}

const handlePriorityChange = (priority: Priority | 'all') => {
  currentPriority.value = priority
}

const handleSortChange = (sortBy: SortType, sortOrder: SortOrder) => {
  currentSortBy.value = sortBy
  currentSortOrder.value = sortOrder
}

// 滚动到表单
const scrollToForm = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<style scoped>
#app {
  min-height: 100vh;
  background: #f5f7fa;
}

.el-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 20px;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
}

.app-title {
  margin: 0;
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 28px;
  font-weight: 600;
}

.el-main {
  padding: 20px;
}

.main-content {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

@media (max-width: 768px) {
  .app-title {
    font-size: 20px;
  }
  
  .el-main {
    padding: 12px;
  }
}
</style>
