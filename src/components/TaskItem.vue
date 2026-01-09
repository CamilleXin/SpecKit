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
  cursor: move;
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
  flex-wrap: wrap;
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
  white-space: pre-wrap;
  word-break: break-word;
}

.task-meta {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #909399;
  flex-wrap: wrap;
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
  align-items: flex-start;
}

@media (max-width: 768px) {
  .task-item {
    flex-direction: column;
  }
  
  .task-actions {
    flex-direction: row;
    justify-content: flex-end;
  }
}
</style>
