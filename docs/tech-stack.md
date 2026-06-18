# 技术栈说明

跟随 `easy-coding` 模板默认技术栈，未做变更。

## 前端（web/）
- React 18 + Vite 5
- Tailwind CSS 3（设计 Token 见 `web/tailwind.config.js`，源自 `designs/todolist-mvp`）
- Zustand 4（状态管理）
- TypeScript 5（严格模式，`noUnusedLocals`/`noUnusedParameters`）
- pnpm

## 后端（server/）
- Fastify 4
- Prisma 5 + MySQL 8
- TypeScript 5（严格模式）
- pnpm

## 选型说明
- 持久化采用 MySQL（而非 localStorage）：真正满足「刷新/关闭不丢失」，顺随模板与群内基础设施；PRD 排除的仅是「多端同步/第三方登录」，单用户服务端存储不违反 MVP 范围。
- MVP 无鉴权；User model 与 JWT 能力保留供后续迭代。
- 构建命令：`pnpm install` → `pnpm -r run build`；后端 Prisma：`pnpm --filter @todolist/server exec prisma validate/generate`。
