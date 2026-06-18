import Fastify from 'fastify'
import cors from '@fastify/cors'
import helmet from '@fastify/helmet'
import rateLimit from '@fastify/rate-limit'

import { healthRoutes } from './modules/health/routes.js'
import { taskRoutes } from './modules/task/routes.js'
import { ErrorCode } from './shared/response.js'
import prisma from './lib/prisma.js'

async function buildApp() {
  const fastify = Fastify({
    logger: {
      level: process.env.NODE_ENV === 'development' ? 'debug' : 'info',
    },
  })

  // 注册插件
  await fastify.register(helmet)
  await fastify.register(cors, {
    origin: ['http://localhost:5173', 'http://localhost:3000'],
    credentials: true,
  })
  await fastify.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
  })

  // 挂载 Prisma
  fastify.decorate('prisma', prisma)

  // 注册路由
  await fastify.register(healthRoutes, { prefix: '/api' })
  await fastify.register(taskRoutes, { prefix: '/api' })

  // 404 路由统一格式
  fastify.setNotFoundHandler((request, reply) => {
    return reply.code(404).send({
      code: ErrorCode.NOT_FOUND,
      data: null,
      message: '路由不存在',
    })
  })

  // 错误处理
  fastify.setErrorHandler((error, request, reply) => {
    // 业务异常：按异常携带的状态码与错误码返回（鸭子类型，避免 ESM 下 instanceof 失效）
    if (error && error.name === 'BusinessException' && typeof error.code === 'number' && typeof error.statusCode === 'number') {
      return reply.code(error.statusCode).send({
        code: error.code,
        data: null,
        message: error.message,
      })
    }

    if (error.validation) {
      return reply.code(400).send({
        code: ErrorCode.PARAM_ERROR,
        data: null,
        message: '参数校验失败',
        errors: error.validation,
      })
    }

    request.log.error(error)

    return reply.code(500).send({
      code: ErrorCode.INTERNAL_ERROR,
      data: null,
      message: '服务器内部错误',
    })
  })

  return fastify
}

export default buildApp
