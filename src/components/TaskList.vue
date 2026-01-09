<template>
  <div class="task-list-container">
    <el-empty v-if="tasks.length === 0" description="暂无任务">
      <el-button type="primary" @click="$emit('createFirst')">创建第一个任务</el-button>
    </el-empty>
    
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
import type { Task } from '../types/task'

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
  createFirst: []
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
