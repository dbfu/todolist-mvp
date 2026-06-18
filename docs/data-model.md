# 数据模型定义

对应 `server/prisma/schema.prisma`。

## Task（任务，核心实体）

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | String | @id @default(cuid()) | 主键 |
| title | String | VarChar(200)，非空 | 任务标题，业务层校验 trim 后非空 |
| note | String? | Text | 备注，可空 |
| priority | Priority | @default(MID) | 高/中/低 |
| dueDate | DateTime? | @map("due_date") | 截止日期（当天 00:00:00） |
| done | Boolean | @default(false) | 是否完成 |
| completedAt | DateTime? | @map("completed_at") | 完成时间 |
| createdAt | DateTime | @default(now()) | 创建时间 |
| updatedAt | DateTime | @updatedAt | 更新时间 |

索引：`@@index([done, priority, createdAt])`（支撑排序）、`@@index([dueDate])`（支撑今日/逾期筛选）。

## Priority（枚举）

| 值 | 含义 | 排序权重 |
|----|------|----------|
| HIGH | 高 | 3 |
| MID | 中 | 2 |
| LOW | 低 | 1 |

## User（保留，供后续登录迭代）

`id / email(unique) / password / name / phone / role / isActive / createdAt / updatedAt`。MVP 不使用，暂不与 Task 建立外键；后续迭代可加 `userId` 关联实现多用户。

## 关系

MVP 单用户，Task 不挂 User。后续迭代：

```
model Task {
  ...
  userId Int?   @map("user_id")
  user   User?  @relation(fields: [userId], references: [id])
}
```
