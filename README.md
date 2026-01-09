# TODO 任务管理器

一个功能全面的任务管理应用，基于 Vue 3 + TypeScript + Element Plus 构建。

## ✨ 功能特性

- ✅ **任务管理** - 创建、编辑、删除任务
- 📝 **详细描述** - 为任务添加详细说明
- 🎯 **优先级设置** - 高、中、低三级优先级
- ✔️ **完成状态** - 快速标记任务完成/未完成
- 🔄 **拖拽排序** - 直观的拖拽重新排序
- 🔍 **筛选功能** - 按状态和优先级筛选
- 📊 **任务统计** - 实时统计任务数据
- 💾 **本地存储** - 使用 localStorage 自动保存
- 📱 **响应式设计** - 完美适配移动端和桌面端

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

访问 http://localhost:5173

### 生产构建

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 🛠 技术栈

- **前端框架**: Vue 3 (Composition API)
- **UI 组件库**: Element Plus
- **语言**: TypeScript
- **构建工具**: Vite
- **拖拽功能**: Sortable.js
- **状态管理**: Vue Composition API
- **数据持久化**: localStorage

## 📁 项目结构

```
src/
├── components/          # Vue 组件
│   ├── TaskStats.vue   # 任务统计组件
│   ├── TaskForm.vue    # 任务表单组件
│   ├── TaskFilter.vue  # 筛选排序组件
│   ├── TaskItem.vue    # 任务项组件
│   └── TaskList.vue    # 任务列表组件
├── composables/        # 组合式函数
│   ├── useTask.ts      # 任务管理逻辑
│   └── useLocalStorage.ts # localStorage 封装
├── types/              # TypeScript 类型定义
│   └── task.ts         # 任务相关类型
├── App.vue             # 根组件
├── main.ts             # 应用入口
└── style.css           # 全局样式
```

## 📖 使用指南

### 创建任务
1. 在顶部表单中输入任务标题
2. 选择优先级（高/中/低）
3. 可选填写详细描述
4. 点击"添加任务"按钮

### 管理任务
- **完成任务**: 点击任务前的复选框
- **编辑任务**: 点击编辑按钮，修改后保存
- **删除任务**: 点击删除按钮并确认
- **调整顺序**: 直接拖拽任务卡片

### 筛选和排序
- **按状态筛选**: 全部/未完成/已完成
- **按优先级筛选**: 全部/高/中/低
- **排序方式**: 创建时间/更新时间/优先级/完成状态
- **排序方向**: 升序/降序

## 🎨 界面预览

应用采用现代化设计，包含：
- 紫色渐变顶栏
- 卡片式布局
- 优先级颜色标识（红色/橙色/绿色）
- 已完成任务半透明显示
- 流畅的动画效果

## 💡 特色功能

### 智能拖拽
- 只有在显示全部任务且默认排序时才启用拖拽
- 防止在筛选或自定义排序时产生冲突

### 数据持久化
- 所有操作自动保存到 localStorage
- 刷新页面数据不丢失
- 支持多达 1000+ 任务

### 响应式设计
- 桌面端：宽敞的多列布局
- 移动端：垂直堆叠，优化触摸操作

## 📝 开发说明

### 核心 Composable

#### useTask
提供完整的任务管理功能：
- `tasks`: 响应式任务列表
- `stats`: 计算属性，任务统计
- `createTask()`: 创建任务
- `updateTask()`: 更新任务
- `deleteTask()`: 删除任务
- `toggleTaskCompleted()`: 切换完成状态
- `reorderTasks()`: 重新排序
- `filterTasks()`: 筛选任务
- `sortTasks()`: 排序任务

#### useLocalStorage
封装 localStorage 操作：
- 自动序列化/反序列化
- 监听变化自动保存
- 错误处理

## 🔧 配置说明

### TypeScript
项目使用严格的 TypeScript 配置，确保类型安全。

### Vite
开发服务器配置了热模块替换（HMR），提供极速的开发体验。

### Element Plus
使用中文语言包，全局注册所有图标组件。

## 🐛 已知问题

无

## 📄 License

MIT

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📮 联系方式

如有问题，请提交 Issue。
