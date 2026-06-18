# 系统架构

## 架构总览

TodoList MVP 采用前后端分离的单页应用架构：

```
浏览器 (React SPA)
   │  fetch /api/*
   ▼
Fastify (REST API, :3000)
   │  Prisma Client
   ▼
MySQL 8 (tasks / users)
```

- 前端为极简单页，聚焦「3 秒记录 + 一眼看清今天」。
- 后端提供任务 CRUD REST 接口，数据持久化到 MySQL。
- MVP 无鉴权、单用户；User model 保留供后续登录迭代。
- 开发期 Vite 把 `/api` 代理到 `http://localhost:3000`（见 `web/vite.config.ts`）。

## 模块拆分

### 前端（web/）

| 路径 | 职责 |
|------|------|
| `src/modules/task/TaskPage.tsx` | 单页组装：顶部输入、筛选 Tab、任务列表 |
| `src/modules/task/components/` | `Composer`、`FilterTabs`、`TaskList`+`TaskItem`、`EditModal`、`DeleteConfirmModal`、`EmptyState`、`Toast`（由前端开发实现） |
| `src/shared/services/api.ts` | HTTP 基础设施 + `taskApi`（已就绪） |
| `src/shared/store/useTaskStore.ts` | Zustand：tasks、activeFilter、counts、CRUD actions（由前端开发实现） |
| `src/shared/utils/date.ts` | today / isOverdue / formatDate（由前端开发实现） |
| `src/shared/components/` | 通用组件（Modal、Button、EmptyState 等） |

### 后端（server/）

| 路径 | 职责 |
|------|------|
| `src/modules/task/routes.ts` | Fastify 路由：CRUD（由后端开发实现） |
| `src/modules/task/service.ts` | 业务逻辑：排序、筛选、逾期计算、校验（由后端开发实现） |
| `src/modules/health/routes.ts` | 健康检查 + 统一响应工具（`success`/`error`） |
| `src/lib/prisma.ts` | Prisma Client 单例 |
| `src/app.ts` | Fastify 实例组装、插件、路由注册、错误处理 |
| `prisma/schema.prisma` | Task / User / Priority 数据模型 |

## 依赖关系

```
TaskPage → useTaskStore → taskApi(api.ts) → Fastify /api/tasks → task.service → Prisma → MySQL
```

## 状态流转（任务）

```
新建(done=false) ──勾选──▶ 已完成(done=true, completedAt=now)
已完成          ──取消勾选──▶ 待办(done=false, completedAt=null)
任意状态        ──编辑──▶ 更新 title/note/priority/dueDate
任意状态        ──删除──▶ 物理删除
```

## 跨端一致约定

- 时间：`dueDate` 仅日期，服务端按「当天 00:00:00」存储；前后端逾期判定统一用 `!done && dueDate < today`。
- 排序：服务端按「未完成在前 → HIGH>MID>LOW → createdAt 倒序」返回，前端可直接渲染。
- 优先级枚举：`HIGH` / `MID` / `LOW`（前后端统一字符串）。
