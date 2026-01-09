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
          maxlength="100"
          show-word-limit
        />
      </el-form-item>
      
      <el-form-item label="任务描述">
        <el-input
          v-model="formData.description"
          type="textarea"
          :rows="3"
          placeholder="请输入任务描述（可选）"
          maxlength="500"
          show-word-limit
        />
      </el-form-item>
      
      <el-form-item label="优先级" required>
        <el-radio-group v-model="formData.priority">
          <el-radio :label="Priority.HIGH">
            <el-tag type="danger">高</el-tag>
          </el-radio>
          <el-radio :label="Priority.MEDIUM">
            <el-tag type="warning">中</el-tag>
          </el-radio>
          <el-radio :label="Priority.LOW">
            <el-tag type="success">低</el-tag>
          </el-radio>
        </el-radio-group>
      </el-form-item>
      
      <el-form-item>
        <el-button type="primary" @click="handleSubmit" :disabled="!formData.title.trim()">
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
import { Priority, type TaskInput, type Task } from '../types/task'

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
  if (!formData.title.trim()) return
  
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

<style scoped>
.task-form-card {
  margin-bottom: 20px;
}
</style>
