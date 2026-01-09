<template>
  <el-card class="stats-card">
    <div class="stats-container">
      <div class="stat-item">
        <el-icon :size="32"><Document /></el-icon>
        <div class="stat-content">
          <span class="stat-label">总任务</span>
          <span class="stat-value">{{ stats.total }}</span>
        </div>
      </div>
      
      <div class="stat-item">
        <el-icon :size="32"><CircleCheck /></el-icon>
        <div class="stat-content">
          <span class="stat-label">已完成</span>
          <span class="stat-value completed">{{ stats.completed }}</span>
        </div>
      </div>
      
      <div class="stat-item">
        <el-icon :size="32"><Clock /></el-icon>
        <div class="stat-content">
          <span class="stat-label">未完成</span>
          <span class="stat-value incomplete">{{ stats.incomplete }}</span>
        </div>
      </div>
      
      <div class="stat-item">
        <el-icon :size="32"><WarningFilled /></el-icon>
        <div class="stat-content">
          <span class="stat-label">高优先级</span>
          <span class="stat-value high-priority">{{ stats.highPriority }}</span>
        </div>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { Document, CircleCheck, Clock, WarningFilled } from '@element-plus/icons-vue'
import type { TaskStats } from '../types/task'

interface Props {
  stats: TaskStats
}

defineProps<Props>()
</script>

<style scoped>
.stats-card {
  margin-bottom: 20px;
}

.stats-container {
  display: flex;
  justify-content: space-around;
  gap: 20px;
  flex-wrap: wrap;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 12px;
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

@media (max-width: 768px) {
  .stats-container {
    flex-direction: column;
  }
  
  .stat-item {
    justify-content: center;
  }
}
</style>
