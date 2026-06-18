# TodoList

一个极简单页的待办事项网页应用 ——「3 秒内记录一个任务，一眼看清今天该做什么」。

## 功能（MVP）

- 任务增删改查（标题、备注、优先级、截止日期）
- 待办 / 已完成 状态切换
- 四个筛选 Tab：全部 / 今日 / 待办 / 已完成
- 优先级排序、逾期标红、已完成灰显划线、空列表引导
- 数据持久化到 MySQL（刷新/关闭不丢失）

详见 `docs/prd` 与 `designs/todolist-mvp`。

## 技术栈

### 前端
- React 18 + Vite 5
- Tailwind CSS 3
- Zustand 4
- TypeScript 5

### 后端
- Fastify 4
- Prisma 5
- MySQL 8
- TypeScript 5

## 快速开始

### 1. 安装依赖
```bash
pnpm install
```

### 2. 配置数据库

修改 `server/.env` 中的数据库连接信息（密码含 `@` 需 URL 编码为 `%40`）：

```bash
DATABASE_URL="mysql://root:password@host:3306/todolist"
```

创建数据库：
```bash
mysql -u root -p -e "CREATE DATABASE todolist CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

### 3. 初始化数据库

```bash
cd server
pnpm db:generate   # 生成 Prisma Client
pnpm db:push       # 推送 schema 到数据库
```

### 4. 启动开发服务器
```bash
pnpm dev
```

- 前端地址：http://localhost:5173
- 后端地址：http://localhost:3000

### 常用命令

| 命令 | 说明 |
|------|------|
| `pnpm dev` | 同时启动前后端 |
| `pnpm build` | 构建前后端 |
| `cd server && pnpm db:studio` | 打开 Prisma Studio |
| `cd server && pnpm db:push` | 同步 schema 到数据库 |

## 项目结构

```
todolist/
├── web/                    # 前端项目
│   └── src/
│       ├── modules/task/   # 任务单页模块
│       ├── shared/         # 组件 / 服务 / 工具
│       └── App.tsx
├── server/                 # 后端项目
│   ├── src/
│   │   ├── modules/        # 业务模块（health + 待实现的 task）
│   │   ├── lib/prisma.ts   # Prisma 客户端
│   │   └── app.ts
│   └── prisma/schema.prisma
├── docs/                   # 架构与接口文档
├── CLAUDE.md               # 项目约束
└── README.md
```

## 文档

- 架构设计：[docs/architecture.md](./docs/architecture.md)
- 数据模型：[docs/data-model.md](./docs/data-model.md)
- 接口规范：[docs/api-spec.md](./docs/api-spec.md)
- 技术栈：[docs/tech-stack.md](./docs/tech-stack.md)
- 开发规范：[CLAUDE.md](./CLAUDE.md)
