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
          <el-option label="高" :value="Priority.HIGH" />
          <el-option label="中" :value="Priority.MEDIUM" />
          <el-option label="低" :value="Priority.LOW" />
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
.filter-card {
  margin-bottom: 20px;
}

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

@media (max-width: 768px) {
  .filter-container {
    flex-direction: column;
    align-items: stretch;
  }
  
  .filter-item {
    width: 100%;
  }
}
</style>
