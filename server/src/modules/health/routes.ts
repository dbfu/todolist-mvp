import type { FastifyPluginAsync } from 'fastify'

// 统一响应工具统一收敛到 shared/response，这里保持向后兼容导出
export {
  type ApiResponse,
  ErrorCode,
  success,
  error,
  BusinessException,
  notFound,
  paramError,
} from '../../shared/response.js'

import { success } from '../../shared/response.js'

// 健康检查路由
export const healthRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get('/health', async () => {
    return success({
      status: 'ok',
      timestamp: new Date().toISOString(),
    })
  })

  fastify.get('/ready', async () => {
    // 可以在这里添加数据库连接检查等
    return success({
      status: 'ready',
      timestamp: new Date().toISOString(),
    })
  })
}
