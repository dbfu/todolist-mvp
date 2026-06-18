import type { FastifyPluginAsync, FastifyReply } from 'fastify'

import { success, BusinessException } from '../../shared/response.js'
import {
  TaskService,
  type CreateTaskInput,
  type UpdateTaskInput,
} from './service.js'

/** 业务异常判定：instanceof 优先，鸭子类型兜底（规避 ESM 多实例风险） */
function isBusinessError(err: unknown): err is BusinessException {
  if (err instanceof BusinessException) return true
  return (
    !!err &&
    typeof err === 'object' &&
    (err as { name?: string }).name === 'BusinessException' &&
    typeof (err as { code?: unknown }).code === 'number' &&
    typeof (err as { statusCode?: unknown }).statusCode === 'number'
  )
}

/**
 * 捕获 service 抛出的业务异常并按统一格式返回。
 * 业务异常（BusinessException）→ { code, data:null, message } + 对应 HTTP 状态码。
 * 非业务异常向上抛出，交由 Fastify 全局 setErrorHandler 处理（500/50000）。
 */
async function handle<T>(reply: FastifyReply, fn: () => Promise<T>): Promise<FastifyReply> {
  try {
    const data = await fn()
    return reply.send(success(data))
  } catch (err) {
    if (isBusinessError(err)) {
      return reply.code(err.statusCode).send({
        code: err.code,
        data: null,
        message: err.message,
      })
    }
    throw err
  }
}

// 任务 REST 路由：仅做参数解析与调用 service，业务逻辑全部在 service 中
export const taskRoutes: FastifyPluginAsync = async (fastify) => {
  const service = new TaskService(fastify.prisma)

  // 创建任务
  fastify.post('/tasks', async (request, reply) => {
    const input = (request.body ?? {}) as CreateTaskInput
    return handle(reply, async () => {
      const task = await service.create(input)
      reply.code(201)
      return task
    })
  })

  // 任务列表（带筛选）
  fastify.get('/tasks', async (request, reply) => {
    const { filter } = request.query as { filter?: string }
    return handle(reply, () => service.list(filter))
  })

  // 任务详情
  fastify.get('/tasks/:id', async (request, reply) => {
    const { id } = request.params as { id: string }
    return handle(reply, () => service.getById(id))
  })

  // 更新任务（任意子集）
  fastify.patch('/tasks/:id', async (request, reply) => {
    const { id } = request.params as { id: string }
    const input = (request.body ?? {}) as UpdateTaskInput
    return handle(reply, () => service.update(id, input))
  })

  // 删除任务
  fastify.delete('/tasks/:id', async (request, reply) => {
    const { id } = request.params as { id: string }
    return handle(reply, async () => {
      await service.remove(id)
      return null
    })
  })
}
