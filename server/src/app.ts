import Fastify from 'fastify'
import cors from '@fastify/cors'
import helmet from '@fastify/helmet'
import rateLimit from '@fastify/rate-limit'

import { healthRoutes } from './modules/health/routes.js'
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
  // TodoList MVP 任务接口由后端开发按 docs/api-spec.md 实现：
  //   await fastify.register(taskRoutes, { prefix: '/api' })
  await fastify.register(healthRoutes, { prefix: '/api' })

  // 错误处理
  fastify.setErrorHandler((error, request, reply) => {
    if (error.validation) {
      return reply.code(400).send({
        code: 1001,
        message: '参数校验失败',
        errors: error.validation,
      })
    }

    fastify.log.error(error)

    return reply.code(500).send({
      code: 50000,
      message: '服务器内部错误',
    })
  })

  return fastify
}

export default buildApp
