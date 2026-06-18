// 统一响应格式与错误码定义（前后端共享约定见 docs/api-spec.md / CLAUDE.md）

// API 响应格式
export interface ApiResponse<T = unknown> {
  code: number
  data: T
  message: string
}

// 错误码定义
export const ErrorCode = {
  SUCCESS: 0,
  PARAM_ERROR: 1001, // 参数错误（空标题等）
  AUTH_FAILED: 1002, // 认证失败（预留）
  PERMISSION_DENIED: 1003, // 权限不足（预留）
  NOT_FOUND: 1004, // 资源不存在
  INTERNAL_ERROR: 50000, // 服务器内部错误
} as const

// 成功响应
export function success<T>(data: T, message = 'success'): ApiResponse<T> {
  return { code: ErrorCode.SUCCESS, data, message }
}

// 错误响应（仅构造 body，不抛出）
export function error(code: number, message: string): ApiResponse<null> {
  return { code, data: null, message }
}

/**
 * 业务异常：携带错误码与 HTTP 状态码，由全局 errorHandler 统一处理。
 */
export class BusinessException extends Error {
  code: number
  statusCode: number

  constructor(code: number, message: string, statusCode = 400) {
    super(message)
    this.name = 'BusinessException'
    this.code = code
    this.statusCode = statusCode
  }
}

export function notFound(message = '资源不存在'): BusinessException {
  return new BusinessException(ErrorCode.NOT_FOUND, message, 404)
}

export function paramError(message = '参数错误'): BusinessException {
  return new BusinessException(ErrorCode.PARAM_ERROR, message, 400)
}
