import type { PrismaClient, Task, Prisma } from '@prisma/client'

import {
  ErrorCode,
  paramError,
  notFound,
  type BusinessException,
} from '../../shared/response.js'

// ==================== 类型定义 ====================

export type Priority = 'HIGH' | 'MID' | 'LOW'
export type TaskFilter = 'all' | 'today' | 'todo' | 'done'

const VALID_PRIORITIES: Priority[] = ['HIGH', 'MID', 'LOW']
const VALID_FILTERS: TaskFilter[] = ['all', 'today', 'todo', 'done']

/** 优先级排序权重：HIGH(3) > MID(2) > LOW(1) */
const PRIORITY_WEIGHT: Record<Priority, number> = {
  HIGH: 3,
  MID: 2,
  LOW: 1,
}

export interface CreateTaskInput {
  title?: unknown
  note?: unknown
  priority?: unknown
  dueDate?: unknown
}

export interface UpdateTaskInput {
  title?: unknown
  note?: unknown
  priority?: unknown
  dueDate?: unknown
  done?: unknown
}

// ==================== 业务异常类型（仅供 service 内部抛出） ====================
// 这里不直接用 BusinessException 类型避免与 shared 重复，复用 shared 抛出。

export class TaskService {
  constructor(private readonly prisma: PrismaClient) {}

  // ==================== 创建 ====================
  async create(input: CreateTaskInput): Promise<Task> {
    const title = parseTitle(input.title, true)
    const note = parseNote(input.note)
    const priority = parsePriority(input.priority)
    const dueDate = parseDueDate(input.dueDate)

    return this.prisma.task.create({
      data: {
        title,
        note,
        priority,
        dueDate,
      },
    })
  }

  // ==================== 列表（带筛选 + 规范排序） ====================
  async list(filterRaw: unknown): Promise<Task[]> {
    const filter = parseFilter(filterRaw)

    const where = this.buildWhere(filter)
    // 取出后端数据集合后在应用层做规范排序，保证优先级权重不受 DB 枚举排序影响
    const tasks = await this.prisma.task.findMany({ where })

    return sortTasks(tasks)
  }

  // ==================== 详情 ====================
  async getById(id: string): Promise<Task> {
    const task = await this.prisma.task.findUnique({ where: { id } })
    if (!task) {
      throw notFound('任务不存在')
    }
    return task
  }

  // ==================== 更新（任意子集） ====================
  async update(id: string, input: UpdateTaskInput): Promise<Task> {
    const existing = await this.prisma.task.findUnique({ where: { id } })
    if (!existing) {
      throw notFound('任务不存在')
    }

    const data: Prisma.TaskUpdateInput = {}

    if ('title' in input) {
      data.title = parseTitle(input.title, true)
    }
    if ('note' in input) {
      data.note = parseNote(input.note)
    }
    if ('priority' in input) {
      data.priority = parsePriority(input.priority)
    }
    if ('dueDate' in input) {
      data.dueDate = parseDueDate(input.dueDate)
    }
    if ('done' in input) {
      const done = parseDone(input.done)
      data.done = done
      // done false→true 写 completedAt；true→false 清空
      if (done && !existing.done) {
        data.completedAt = new Date()
      } else if (!done) {
        data.completedAt = null
      }
    }

    return this.prisma.task.update({ where: { id }, data })
  }

  // ==================== 删除 ====================
  async remove(id: string): Promise<void> {
    const existing = await this.prisma.task.findUnique({ where: { id } })
    if (!existing) {
      throw notFound('任务不存在')
    }
    await this.prisma.task.delete({ where: { id } })
  }

  // ==================== 筛选条件构建 ====================
  private buildWhere(filter: TaskFilter): Prisma.TaskWhereInput {
    if (filter === 'all') {
      return {}
    }

    if (filter === 'todo') {
      return { done: false }
    }

    if (filter === 'done') {
      return { done: true }
    }

    // today：截止日期 = 今天，含已逾期未完成
    //   = {dueDate 在今天} ∪ {!done && dueDate < 今天}
    //   等价：dueDate < 明天 0点  AND  (dueDate >= 今天0点 OR !done)
    const startOfToday = atLocalMidnight(new Date())
    const startOfTomorrow = new Date(startOfToday)
    startOfTomorrow.setDate(startOfTomorrow.getDate() + 1)

    return {
      dueDate: {
        lt: startOfTomorrow,
      },
      AND: [
        {
          OR: [
            { dueDate: { gte: startOfToday } },
            { done: false },
          ],
        },
      ],
    }
  }
}

// ==================== 排序 ====================
/**
 * 规范排序：未完成在前 → 优先级 HIGH>MID>LOW → createdAt 倒序（最新在上）
 */
export function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    // 1. 未完成在前：done=false 排在 done=true 之前
    if (a.done !== b.done) {
      return a.done ? 1 : -1
    }
    // 2. 优先级 HIGH > MID > LOW（权重倒序）
    const wDiff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority]
    if (wDiff !== 0) {
      return wDiff
    }
    // 3. createdAt 倒序
    return b.createdAt.getTime() - a.createdAt.getTime()
  })
}

// ==================== 逾期判定（供其它模块复用，与前端规则一致） ====================
/**
 * 逾期：!done && dueDate < 今天（当天 00:00:00）
 */
export function isOverdue(task: Pick<Task, 'done' | 'dueDate'>): boolean {
  if (task.done || !task.dueDate) return false
  return task.dueDate.getTime() < atLocalMidnight(new Date()).getTime()
}

// ==================== 日期工具 ====================
/**
 * 将任意日期值归一化为「本地当天 00:00:00」的 Date。
 * 接受 'YYYY-MM-DD' / ISO 字符串 / Date。
 */
function normalizeToDate(value: unknown): Date {
  if (value instanceof Date) {
    return atLocalMidnight(value)
  }
  if (typeof value === 'string') {
    const trimmed = value.trim()
    // 兼容 'YYYY-MM-DD' 与 ISO 全格式：只取日期部分
    const datePart = trimmed.slice(0, 10)
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(datePart)
    if (!m) {
      throw paramError('dueDate 格式应为 YYYY-MM-DD')
    }
    const year = Number(m[1])
    const month = Number(m[2]) - 1
    const day = Number(m[3])
    const d = new Date(year, month, day)
    if (
      d.getFullYear() !== year ||
      d.getMonth() !== month ||
      d.getDate() !== day
    ) {
      throw paramError('dueDate 不是有效日期')
    }
    return d // 本地当天 0 点
  }
  throw paramError('dueDate 格式应为 YYYY-MM-DD')
}

/** 取 Date 的本地当天 00:00:00 */
function atLocalMidnight(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

// ==================== 参数解析 ====================
function parseTitle(value: unknown, required: true): string
function parseTitle(value: unknown, required: boolean): string {
  if (typeof value !== 'string') {
    throw paramError('title 必须为字符串')
  }
  const trimmed = value.trim()
  if (required && trimmed === '') {
    throw paramError('标题不能为空')
  }
  if (trimmed.length > 200) {
    throw paramError('标题长度不能超过 200')
  }
  return trimmed
}

function parseNote(value: unknown): string | null {
  if (value === undefined || value === null) return null
  if (typeof value !== 'string') {
    throw paramError('note 必须为字符串')
  }
  return value
}

function parsePriority(value: unknown): Priority {
  if (value === undefined || value === null || value === '') {
    return 'MID'
  }
  if (typeof value !== 'string' || !VALID_PRIORITIES.includes(value as Priority)) {
    throw paramError('priority 必须为 HIGH / MID / LOW')
  }
  return value as Priority
}

function parseDueDate(value: unknown): Date | null {
  if (value === undefined || value === null || value === '') {
    return null
  }
  return normalizeToDate(value)
}

function parseDone(value: unknown): boolean {
  if (typeof value !== 'boolean') {
    throw paramError('done 必须为布尔值')
  }
  return value
}

function parseFilter(value: unknown): TaskFilter {
  if (value === undefined || value === null || value === '') {
    return 'all'
  }
  if (typeof value !== 'string' || !VALID_FILTERS.includes(value as TaskFilter)) {
    throw paramError('filter 必须为 all / today / todo / done')
  }
  return value as TaskFilter
}

// 导出错误码供 routes 复用（避免循环依赖）
export { ErrorCode, type BusinessException }
