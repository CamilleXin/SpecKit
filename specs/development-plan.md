# TODO 任务管理器 - 开发计划

## 技术选型

### 前端技术栈
- **框架**: Vue 3 (组合式 API / Composition API)
- **UI 组件库**: Element Plus
- **构建工具**: Vite
- **语言**: TypeScript
- **状态管理**: Pinia
- **数据持久化**: localStorage
- **拖拽功能**: Sortable.js 或 VueDraggable

### 项目结构
```
specKitTask/
├── src/
│   ├── components/           # 组件目录
│   │   ├── TaskForm.vue     # 任务创建/编辑表单
│   │   ├── TaskItem.vue     # 单个任务项
│   │   ├── TaskList.vue     # 任务列表
│   │   ├── TaskFilter.vue   # 筛选和排序控制
│   │   └── TaskStats.vue    # 任务统计
│   ├── composables/         # 组合式函数
│   │   ├── useTask.ts       # 任务管理逻辑
│   │   └── useLocalStorage.ts # localStorage 封装
│   ├── types/               # TypeScript 类型定义
│   │   └── task.ts          # 任务相关类型
│   ├── utils/               # 工具函数
│   │   └── helpers.ts       # 辅助函数
│   ├── App.vue              # 根组件
│   ├── main.ts              # 应用入口
│   └── style.css            # 全局样式
├── public/
├── specs/                   # 项目规格文档
│   ├── product-spec.md      # 产品规格说明
│   └── development-plan.md  # 开发计划（本文档）
├── package.json
├── tsconfig.json
├── vite.config.ts
└── index.html
```

## 开发阶段划分

### 第一阶段：项目初始化（1天）
**目标**: 搭建项目基础架构

#### 任务清单
- [x] 初始化 Vue 3 + Vite + TypeScript 项目
- [ ] 安装并配置 Element Plus
- [ ] 配置 TypeScript 和 ESLint
- [ ] 创建基础项目结构
- [ ] 配置 Vite 构建选项

#### 技术实现
```bash
# 创建项目
npm create vite@latest . -- --template vue-ts

# 安装依赖
npm install
npm install element-plus
npm install @element-plus/icons-vue
npm install sortablejs
npm install @types/sortablejs -D
```

#### 配置文件
**main.ts**
```typescript
import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import App from './App.vue'

const app = createApp(App)
app.use(ElementPlus, { locale: zhCn })
app.mount('#app')
```

---

### 第二阶段：数据模型和工具函数（1天）
**目标**: 定义数据结构和核心业务逻辑

#### 任务清单
- [ ] 定义 TypeScript 类型和接口
- [ ] 实现 localStorage 封装
- [ ] 创建任务管理的组合式函数
- [ ] 实现工具函数（ID生成、日期格式化等）

#### 技术实现

**types/task.ts**
```typescript
export enum Priority {
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low'
}

export enum TaskStatus {
  INCOMPLETE = 'incomplete',
  COMPLETED = 'completed'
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
```

**composables/useLocalStorage.ts**
```typescript
import { ref, watch, Ref } from 'vue'

export function useLocalStorage<T>(key: string, defaultValue: T): Ref<T> {
  const data = ref<T>(defaultValue) as Ref<T>

  // 从 localStorage 读取初始数据
  const storedValue = localStorage.getItem(key)
  if (storedValue) {
    try {
      data.value = JSON.parse(storedValue)
    } catch (e) {
      console.error('Failed to parse localStorage data:', e)
    }
  }

  // 监听数据变化并保存到 localStorage
  watch(
    data,
    (newValue) => {
      localStorage.setItem(key, JSON.stringify(newValue))
    },
    { deep: true }
  )

  return data
}
```

**composables/useTask.ts**
```typescript
import { computed, Ref } from 'vue'
import { Task, TaskInput, Priority, FilterType, SortType, SortOrder } from '../types/task'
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
  const stats = computed(() => ({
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
```

---

### 第三阶段：UI 组件开发（3天）
**目标**: 实现所有界面组件

#### 3.1 任务统计组件（0.5天）
**TaskStats.vue**
```vue
<template>
  <el-card class="stats-card">
    <div class="stats-container">
      <div class="stat-item">
        <el-icon><Document /></el-icon>
        <div class="stat-content">
          <span class="stat-label">总任务</span>
          <span class="stat-value">{{ stats.total }}</span>
        </div>
      </div>
      
      <div class="stat-item">
        <el-icon><Check /></el-icon>
        <div class="stat-content">
          <span class="stat-label">已完成</span>
          <span class="stat-value completed">{{ stats.completed }}</span>
        </div>
      </div>
      
      <div class="stat-item">
        <el-icon><Clock /></el-icon>
        <div class="stat-content">
          <span class="stat-label">未完成</span>
          <span class="stat-value incomplete">{{ stats.incomplete }}</span>
        </div>
      </div>
      
      <div class="stat-item">
        <el-icon><WarningFilled /></el-icon>
        <div class="stat-content">
          <span class="stat-label">高优先级</span>
          <span class="stat-value high-priority">{{ stats.highPriority }}</span>
        </div>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { Document, Check, Clock, WarningFilled } from '@element-plus/icons-vue'

interface Props {
  stats: {
    total: number
    completed: number
    incomplete: number
    highPriority: number
  }
}

defineProps<Props>()
</script>

<style scoped>
.stats-container {
  display: flex;
  justify-content: space-around;
  gap: 20px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.stat-content {
  display: flex;
  flex-direction: column;
}

.stat-label {
  font-size: 12px;
  color: #909399;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
}

.stat-value.completed {
  color: #67c23a;
}

.stat-value.incomplete {
  color: #e6a23c;
}

.stat-value.high-priority {
  color: #f56c6c;
}
</style>
```

#### 3.2 任务表单组件（0.5天）
**TaskForm.vue**
```vue
<template>
  <el-card class="task-form-card">
    <template #header>
      <span>{{ isEdit ? '编辑任务' : '新建任务' }}</span>
    </template>
    
    <el-form :model="formData" label-width="80px" @submit.prevent="handleSubmit">
      <el-form-item label="任务标题" required>
        <el-input
          v-model="formData.title"
          placeholder="请输入任务标题"
          clearable
        />
      </el-form-item>
      
      <el-form-item label="任务描述">
        <el-input
          v-model="formData.description"
          type="textarea"
          :rows="3"
          placeholder="请输入任务描述（可选）"
        />
      </el-form-item>
      
      <el-form-item label="优先级" required>
        <el-radio-group v-model="formData.priority">
          <el-radio label="high">
            <el-tag type="danger">高</el-tag>
          </el-radio>
          <el-radio label="medium">
            <el-tag type="warning">中</el-tag>
          </el-radio>
          <el-radio label="low">
            <el-tag type="success">低</el-tag>
          </el-radio>
        </el-radio-group>
      </el-form-item>
      
      <el-form-item>
        <el-button type="primary" @click="handleSubmit" :disabled="!formData.title">
          {{ isEdit ? '保存' : '添加任务' }}
        </el-button>
        <el-button v-if="isEdit" @click="handleCancel">取消</el-button>
        <el-button v-else @click="handleReset">重置</el-button>
      </el-form-item>
    </el-form>
  </el-card>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue'
import { Priority, TaskInput, Task } from '../types/task'

interface Props {
  isEdit?: boolean
  editTask?: Task | null
}

const props = withDefaults(defineProps<Props>(), {
  isEdit: false,
  editTask: null
})

const emit = defineEmits<{
  submit: [taskInput: TaskInput]
  update: [id: string, taskInput: TaskInput]
  cancel: []
}>()

const formData = reactive<TaskInput>({
  title: '',
  description: '',
  priority: Priority.MEDIUM
})

// 监听编辑任务变化
watch(() => props.editTask, (task) => {
  if (task) {
    formData.title = task.title
    formData.description = task.description || ''
    formData.priority = task.priority
  }
}, { immediate: true })

const handleSubmit = () => {
  if (!formData.title) return
  
  if (props.isEdit && props.editTask) {
    emit('update', props.editTask.id, { ...formData })
  } else {
    emit('submit', { ...formData })
  }
  
  if (!props.isEdit) {
    handleReset()
  }
}

const handleReset = () => {
  formData.title = ''
  formData.description = ''
  formData.priority = Priority.MEDIUM
}

const handleCancel = () => {
  emit('cancel')
}
</script>
```

#### 3.3 筛选和排序组件（0.5天）
**TaskFilter.vue**
```vue
<template>
  <el-card class="filter-card">
    <div class="filter-container">
      <div class="filter-item">
        <span class="filter-label">状态：</span>
        <el-radio-group v-model="localFilter" @change="handleFilterChange">
          <el-radio-button label="all">全部</el-radio-button>
          <el-radio-button label="incomplete">未完成</el-radio-button>
          <el-radio-button label="completed">已完成</el-radio-button>
        </el-radio-group>
      </div>
      
      <div class="filter-item">
        <span class="filter-label">优先级：</span>
        <el-select v-model="localPriority" @change="handlePriorityChange" style="width: 120px">
          <el-option label="全部" value="all" />
          <el-option label="高" value="high" />
          <el-option label="中" value="medium" />
          <el-option label="低" value="low" />
        </el-select>
      </div>
      
      <div class="filter-item">
        <span class="filter-label">排序：</span>
        <el-select v-model="localSortBy" @change="handleSortChange" style="width: 140px">
          <el-option label="创建时间" value="createdAt" />
          <el-option label="更新时间" value="updatedAt" />
          <el-option label="优先级" value="priority" />
          <el-option label="完成状态" value="status" />
        </el-select>
      </div>
      
      <div class="filter-item">
        <el-button
          :icon="localSortOrder === 'asc' ? 'SortUp' : 'SortDown'"
          @click="toggleSortOrder"
        >
          {{ localSortOrder === 'asc' ? '升序' : '降序' }}
        </el-button>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { FilterType, SortType, SortOrder, Priority } from '../types/task'

interface Props {
  filter?: FilterType
  priority?: Priority | 'all'
  sortBy?: SortType
  sortOrder?: SortOrder
}

const props = withDefaults(defineProps<Props>(), {
  filter: 'all',
  priority: 'all',
  sortBy: 'createdAt',
  sortOrder: 'desc'
})

const emit = defineEmits<{
  filterChange: [filter: FilterType]
  priorityChange: [priority: Priority | 'all']
  sortChange: [sortBy: SortType, sortOrder: SortOrder]
}>()

const localFilter = ref<FilterType>(props.filter)
const localPriority = ref<Priority | 'all'>(props.priority)
const localSortBy = ref<SortType>(props.sortBy)
const localSortOrder = ref<SortOrder>(props.sortOrder)

const handleFilterChange = () => {
  emit('filterChange', localFilter.value)
}

const handlePriorityChange = () => {
  emit('priorityChange', localPriority.value)
}

const handleSortChange = () => {
  emit('sortChange', localSortBy.value, localSortOrder.value)
}

const toggleSortOrder = () => {
  localSortOrder.value = localSortOrder.value === 'asc' ? 'desc' : 'asc'
  emit('sortChange', localSortBy.value, localSortOrder.value)
}
</script>

<style scoped>
.filter-container {
  display: flex;
  gap: 20px;
  align-items: center;
  flex-wrap: wrap;
}

.filter-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-label {
  font-size: 14px;
  color: #606266;
  white-space: nowrap;
}
</style>
```

#### 3.4 任务项组件（0.5天）
**TaskItem.vue**
```vue
<template>
  <div class="task-item" :class="{ completed: task.completed }">
    <div class="task-checkbox">
      <el-checkbox
        :model-value="task.completed"
        @change="handleToggleComplete"
        size="large"
      />
    </div>
    
    <div class="task-content">
      <div class="task-header">
        <h3 class="task-title">{{ task.title }}</h3>
        <el-tag :type="priorityType" size="small">
          {{ priorityLabel }}
        </el-tag>
      </div>
      
      <p v-if="task.description" class="task-description">
        {{ task.description }}
      </p>
      
      <div class="task-meta">
        <span class="meta-item">
          <el-icon><Clock /></el-icon>
          创建于 {{ formatDate(task.createdAt) }}
        </span>
        <span v-if="task.updatedAt !== task.createdAt" class="meta-item">
          <el-icon><Edit /></el-icon>
          更新于 {{ formatDate(task.updatedAt) }}
        </span>
      </div>
    </div>
    
    <div class="task-actions">
      <el-button
        type="primary"
        :icon="Edit"
        circle
        @click="handleEdit"
      />
      <el-button
        type="danger"
        :icon="Delete"
        circle
        @click="handleDelete"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Edit, Delete, Clock } from '@element-plus/icons-vue'
import { Task, Priority } from '../types/task'

interface Props {
  task: Task
}

const props = defineProps<Props>()

const emit = defineEmits<{
  toggleComplete: [id: string]
  edit: [task: Task]
  delete: [id: string]
}>()

const priorityType = computed(() => {
  const typeMap = {
    [Priority.HIGH]: 'danger',
    [Priority.MEDIUM]: 'warning',
    [Priority.LOW]: 'success'
  }
  return typeMap[props.task.priority]
})

const priorityLabel = computed(() => {
  const labelMap = {
    [Priority.HIGH]: '高',
    [Priority.MEDIUM]: '中',
    [Priority.LOW]: '低'
  }
  return labelMap[props.task.priority]
})

const formatDate = (dateString: string): string => {
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const handleToggleComplete = () => {
  emit('toggleComplete', props.task.id)
}

const handleEdit = () => {
  emit('edit', props.task)
}

const handleDelete = () => {
  emit('delete', props.task.id)
}
</script>

<style scoped>
.task-item {
  display: flex;
  gap: 16px;
  padding: 16px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  background: white;
  transition: all 0.3s;
}

.task-item:hover {
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.task-item.completed {
  opacity: 0.6;
}

.task-item.completed .task-title {
  text-decoration: line-through;
  color: #909399;
}

.task-checkbox {
  flex-shrink: 0;
}

.task-content {
  flex: 1;
  min-width: 0;
}

.task-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.task-title {
  margin: 0;
  font-size: 16px;
  font-weight: 500;
  color: #303133;
}

.task-description {
  margin: 8px 0;
  font-size: 14px;
  color: #606266;
  line-height: 1.5;
}

.task-meta {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #909399;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.task-actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}
</style>
```

#### 3.5 任务列表组件（1天）
**TaskList.vue**
```vue
<template>
  <div class="task-list-container">
    <el-empty v-if="tasks.length === 0" description="暂无任务" />
    
    <div v-else ref="listRef" class="task-list">
      <TaskItem
        v-for="task in tasks"
        :key="task.id"
        :task="task"
        @toggle-complete="handleToggleComplete"
        @edit="handleEdit"
        @delete="handleDelete"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import Sortable from 'sortablejs'
import { ElMessageBox } from 'element-plus'
import TaskItem from './TaskItem.vue'
import { Task } from '../types/task'

interface Props {
  tasks: Task[]
  draggable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  draggable: true
})

const emit = defineEmits<{
  toggleComplete: [id: string]
  edit: [task: Task]
  delete: [id: string]
  reorder: [tasks: Task[]]
}>()

const listRef = ref<HTMLElement>()
let sortableInstance: Sortable | null = null

const initSortable = () => {
  if (!props.draggable || !listRef.value) return
  
  sortableInstance = Sortable.create(listRef.value, {
    animation: 150,
    handle: '.task-item',
    onEnd: (evt) => {
      if (evt.oldIndex === undefined || evt.newIndex === undefined) return
      
      const newTasks = [...props.tasks]
      const [movedItem] = newTasks.splice(evt.oldIndex, 1)
      newTasks.splice(evt.newIndex, 0, movedItem)
      
      emit('reorder', newTasks)
    }
  })
}

onMounted(() => {
  initSortable()
})

watch(() => props.draggable, () => {
  if (sortableInstance) {
    sortableInstance.destroy()
    sortableInstance = null
  }
  initSortable()
})

const handleToggleComplete = (id: string) => {
  emit('toggleComplete', id)
}

const handleEdit = (task: Task) => {
  emit('edit', task)
}

const handleDelete = async (id: string) => {
  try {
    await ElMessageBox.confirm(
      '确定要删除这个任务吗？',
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    emit('delete', id)
  } catch {
    // 用户取消删除
  }
}
</script>

<style scoped>
.task-list-container {
  min-height: 200px;
}

.task-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
</style>
```

---

### 第四阶段：主应用集成（1天）
**目标**: 整合所有组件，实现完整功能

#### App.vue
```vue
<template>
  <div id="app">
    <el-container>
      <el-header>
        <h1 class="app-title">
          <el-icon><List /></el-icon>
          TODO 任务管理器
        </h1>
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
            :draggable="currentFilter === 'all' && currentSortBy === 'order'"
            @toggle-complete="handleToggleComplete"
            @edit="handleEditTask"
            @delete="handleDeleteTask"
            @reorder="handleReorderTasks"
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
import { Task, TaskInput, FilterType, Priority, SortType, SortOrder } from './types/task'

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
  taskManager.toggleTaskCompleted(id)
}

const handleEditTask = (task: Task) => {
  isEditing.value = true
  editingTask.value = task
  // 滚动到表单
  window.scrollTo({ top: 0, behavior: 'smooth' })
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
</script>

<style scoped>
#app {
  min-height: 100vh;
  background: #f5f7fa;
}

.el-header {
  background: #409eff;
  color: white;
  display: flex;
  align-items: center;
}

.app-title {
  margin: 0;
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 24px;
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
</style>
```

---

### 第五阶段：优化和测试（1天）
**目标**: 完善功能、优化性能、测试

#### 任务清单
- [ ] 响应式布局优化
- [ ] 性能优化（大量任务时的渲染优化）
- [ ] 数据验证和错误处理
- [ ] 用户体验优化（加载状态、动画效果）
- [ ] 功能测试
- [ ] 浏览器兼容性测试
- [ ] 代码优化和重构

#### 优化要点

**1. 响应式设计**
```css
/* 移动端适配 */
@media (max-width: 768px) {
  .filter-container {
    flex-direction: column;
    align-items: stretch;
  }
  
  .stats-container {
    flex-wrap: wrap;
  }
  
  .task-item {
    flex-direction: column;
  }
}
```

**2. 性能优化**
- 使用虚拟滚动（如果任务数量很大）
- 防抖和节流处理
- localStorage 数据压缩

**3. 用户体验**
- 添加加载动画
- 操作成功/失败提示
- 空状态处理
- 键盘快捷键支持

---

## 开发时间估算

| 阶段 | 任务 | 预计时间 |
|------|------|---------|
| 第一阶段 | 项目初始化 | 1天 |
| 第二阶段 | 数据模型和业务逻辑 | 1天 |
| 第三阶段 | UI组件开发 | 3天 |
| 第四阶段 | 主应用集成 | 1天 |
| 第五阶段 | 优化和测试 | 1天 |
| **总计** | | **7天** |

---

## 数据流程图

```
用户操作
   ↓
组件事件触发
   ↓
调用 useTask 组合函数
   ↓
更新响应式数据 (tasks)
   ↓
自动触发 localStorage 保存 (watch)
   ↓
computed 重新计算
   ↓
UI 自动更新
```

---

## 关键技术点

### 1. 数据持久化
使用 `useLocalStorage` 组合函数封装 localStorage 操作，通过 `watch` 实现自动保存。

### 2. 拖拽排序
使用 `Sortable.js` 实现拖拽功能，更新任务顺序后同步到数据层。

### 3. 状态管理
使用 Vue 3 Composition API，通过组合函数 `useTask` 管理所有任务相关的状态和操作。

### 4. 组件通信
- Props down: 父组件向子组件传递数据
- Events up: 子组件通过事件向父组件通信
- 使用 TypeScript 严格类型约束

### 5. Element Plus 集成
- 全局注册 Element Plus
- 使用中文语言包
- 按需使用组件和图标

---

## 部署说明

### 开发环境运行
```bash
npm install
npm run dev
```

### 生产构建
```bash
npm run build
```

构建产物在 `dist` 目录，可直接部署到静态服务器。

### 推荐部署平台
- Vercel
- Netlify
- GitHub Pages
- 阿里云 OSS

---

## 后续扩展建议

1. **数据导出/导入**
   - 支持导出为 JSON 文件
   - 支持从文件导入任务

2. **主题切换**
   - 浅色/深色主题
   - 自定义主题色

3. **任务标签系统**
   - 添加标签管理
   - 按标签筛选

4. **截止日期**
   - 添加日期选择器
   - 过期任务提醒

5. **统计图表**
   - 使用 ECharts 展示任务完成趋势
   - 优先级分布饼图

6. **数据同步**
   - 集成后端 API
   - 用户认证和多设备同步
