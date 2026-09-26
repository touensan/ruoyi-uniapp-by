import { apiBaseUrl } from '../config.ts'
import { useSessionStore } from '../stores/session.ts'

export interface ApiResponse<T> { code: number; msg?: string; data: T }
type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  data?: Record<string, unknown>
  auth?: boolean
}

export function readResponse<T>(status: number, value: unknown): ApiResponse<T> {
  if (status < 200 || status >= 300) throw new Error(`请求失败（HTTP ${status}）`)
  if (!value || typeof value !== 'object' || !('code' in value) || typeof value.code !== 'number') {
    throw new Error('服务返回格式不正确')
  }
  const response = value as ApiResponse<T>
  if (response.code !== 0 && response.code !== 200) {
    throw new Error(typeof response.msg === 'string' ? response.msg : '请求未成功，请稍后重试')
  }
  return response
}

export function request<T>(path: string, options: RequestOptions = {}): Promise<ApiResponse<T>> {
  if (!apiBaseUrl) return Promise.reject(new Error('服务暂未开放'))
  if (!path.startsWith('/') || path.startsWith('//') || /[\\:#]/.test(path) || path.split('/').includes('..')) {
    return Promise.reject(new Error('请求路径无效'))
  }
  const session = useSessionStore()
  const token = session.token
  if (options.auth && !token) return Promise.reject(new Error('请先登录'))
  return new Promise((resolve, reject) => {
    // 回调接口在 Vue 2/3 中一致，不再依赖旧版 Promise 的 [error, response] 格式。
    uni.request({
      url: `${apiBaseUrl}${path}`,
      method: options.method ?? 'GET',
      data: options.data,
      timeout: 15000,
      header: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(options.auth ? { Authorization: `Bearer ${token}` } : {}),
      },
      success(res) {
        try {
          const body = res.data
          if (options.auth && (res.statusCode === 401 ||
            (typeof body === 'object' && body !== null && 'code' in body && body.code === 401))) {
            if (session.token === token) session.clear()
            throw new Error('登录已过期，请重新登录')
          }
          resolve(readResponse<T>(res.statusCode, body))
        } catch (error) { reject(error) }
      },
      fail() { reject(new Error('网络连接失败，请稍后重试')) },
    })
  })
}

export function showError(error: unknown) {
  uni.showToast({ title: error instanceof Error ? error.message : '操作失败，请稍后重试', icon: 'none' })
}
