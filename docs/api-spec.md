# API 规格说明

## 通用约定

- Base URL：`/api`
- 响应格式：`{ code: number, data: any, message: string }`
- 成功：`code = 0`
- 错误码：`1001` 参数错误（空标题等）、`1004` 资源不存在、`50000` 服务器内部错误
- 列表排序（服务端默认返回）：未完成在前 → 优先级 HIGH>MID>LOW → createdAt 倒序
- `dueDate` 为 ISO 日期时间字符串（当天 00:00:00）

## Task 对象

```json
{
  "id": "clxxxx...",
  "title": "买牛奶",
  "note": "",
  "priority": "MID",
  "dueDate": "2026-06-18T00:00:00.000Z",
  "done": false,
  "completedAt": null,
  "createdAt": "2026-06-18T06:00:00.000Z",
  "updatedAt": "2026-06-18T06:00:00.000Z"
}
```

## 接口列表

### 1. 创建任务
- `POST /api/tasks`
- 请求体：
  ```json
  { "title": "买牛奶", "note": "", "priority": "MID", "dueDate": "2026-06-18" }
  ```
  - `title` 必填，trim 后非空，否则 `1001`
  - `priority` 可选，默认 `MID`
  - `dueDate` 可选，ISO 日期
- 响应：`201 { code:0, data: Task, message:"success" }`

### 2. 任务列表
- `GET /api/tasks?filter=all|today|todo|done`
- `filter` 可选，默认 `all`
  - `all`：全部
  - `today`：截止日期 = 今天，含已逾期未完成
  - `todo`：`done = false`
  - `done`：`done = true`
- 响应：`200 { code:0, data: Task[], message:"success" }`（已按规范排序）

### 3. 任务详情
- `GET /api/tasks/:id`
- 响应：`200 { code:0, data: Task }`；不存在 `404 { code:1004, message:"任务不存在" }`

### 4. 更新任务
- `PATCH /api/tasks/:id`
- 请求体（任意子集）：
  ```json
  { "title":"...", "note":"...", "priority":"HIGH", "dueDate":"...", "done":true }
  ```
  - `title` 若提供则 trim 后非空，否则 `1001`
  - `done` 由 false→true 时写 `completedAt`，true→false 时清空
- 响应：`200 { code:0, data: Task }`；不存在 `404`

### 5. 删除任务
- `DELETE /api/tasks/:id`
- 响应：`200 { code:0, data:null, message:"success" }`；不存在 `404`
