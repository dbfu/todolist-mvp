# 项目约束

## 技术栈

### 前端
- 框架：React 18 + Vite 5
- 样式：Tailwind CSS 3（设计 Token 见 `web/tailwind.config.js`，源自 `designs/todolist-mvp`）
- 状态管理：Zustand 4
- 语言：TypeScript 5
- 包管理：pnpm（必须）

### 后端
- 框架：Fastify 4
- ORM：Prisma 5
- 数据库：MySQL 8
- 语言：TypeScript 5
- 包管理：pnpm（必须）

## 代码规范
- 语言：TypeScript（禁止 JavaScript）
- 每个组件不超过 500 行（超过必须拆分）
- 文件命名：kebab-case（如 `task-item.tsx`）
- 目录结构：按功能模块划分（`modules/task`）

## API 规范
- 风格：RESTful
- MVP 无鉴权（任务接口公开）；后续迭代再引入 JWT
- 响应格式：{ code: number, data: any, message: string }
- 错误码定义：
  - 0: 成功
  - 1001: 参数错误（如空标题）
  - 1002: 认证失败（预留）
  - 1003: 权限不足（预留）
  - 1004: 资源不存在
  - 50000: 服务器内部错误
- 前端统一通过 `web/src/shared/services/api.ts` 的 `api` / `taskApi` 调用，禁止在组件中直接 fetch

## 业务规则（TodoList）
- 排序：未完成在前 → 优先级 HIGH > MID > LOW → createdAt 倒序（最新在上）
- 「今日」筛选：截止日期 = 今天，含已逾期未完成
- 逾期判定：`!done && dueDate < 今天`
- 标题必填：trim 后非空，空标题返回 1001
- 完成切换：done=true 时写 completedAt，done=false 时清空

## Prisma 规范
- model 命名：PascalCase（如 Task、User）
- 字段命名：camelCase（如 createdAt）
- 数据库列名：snake_case（使用 @map）
- 必须定义 createdAt 和 updatedAt

## 禁止事项
- 禁止使用 npm 或 yarn 安装依赖
- 禁止在组件中直接调用 API（必须通过 service）
- 禁止在后端 routes 中写业务逻辑（必须放在 service）
- 禁止硬编码配置（必须使用环境变量）
- 禁止前端存储敏感信息
- 禁止跳过 TypeScript 类型检查
