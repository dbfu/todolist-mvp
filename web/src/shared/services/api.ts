// API 响应格式
export interface ApiResponse<T = unknown> {
  code: number
  data: T
  message: string
}

// API 错误码
export const ErrorCode = {
  SUCCESS: 0,
  PARAM_ERROR: 1001,
  AUTH_FAILED: 1002,
  PERMISSION_DENIED: 1003,
} as const

// 基础 API 请求函数
const BASE_URL = '/api'

async function request<T>(
  path: string,
  options?: RequestInit,
): Promise<ApiResponse<T>> {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options?.headers,
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    headers,
    ...options,
  })

  const result = (await response.json()) as ApiResponse<T>

  if (result.code !== ErrorCode.SUCCESS) {
    throw new Error(result.message || '请求失败')
  }

  return result
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, data?: unknown) =>
    request<T>(path, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    }),
  put: <T>(path: string, data?: unknown) =>
    request<T>(path, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    }),
  patch: <T>(path: string, data?: unknown) =>
    request<T>(path, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    }),
  delete: <T>(path: string) =>
    request<T>(path, {
      method: 'DELETE',
    }),
}

// ==================== 任务相关类型与接口（供前端开发对接） ====================

export type Priority = 'HIGH' | 'MID' | 'LOW'
export type TaskFilter = 'all' | 'today' | 'todo' | 'done'

export interface Task {
  id: string
  title: string
  note?: string | null
  priority: Priority
  dueDate?: string | null
  done: boolean
  completedAt?: string | null
  createdAt: string
  updatedAt: string
}

export interface CreateTaskInput {
  title: string
  note?: string
  priority?: Priority
  dueDate?: string
}

export interface UpdateTaskInput {
  title?: string
  note?: string
  priority?: Priority
  dueDate?: string
  done?: boolean
}

export const taskApi = {
  list: (filter?: TaskFilter) => {
    const query = filter ? `?filter=${filter}` : ''
    return api.get<Task[]>(`/tasks${query}`)
  },
  get: (id: string) => api.get<Task>(`/tasks/${id}`),
  create: (data: CreateTaskInput) => api.post<Task>('/tasks', data),
  update: (id: string, data: UpdateTaskInput) => api.patch<Task>(`/tasks/${id}`, data),
  remove: (id: string) => api.delete<null>(`/tasks/${id}`),
}
