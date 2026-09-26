import { apiBaseUrl, wechatAuthEnabled } from '../config.ts'
import { useSessionStore, isUserProfile } from '../stores/session.ts'
import { readResponse, request } from '../utils/request.ts'
import { resourceUrl } from '../utils/resource.ts'

function requireAccountService() {
  if (!wechatAuthEnabled || !apiBaseUrl) throw new Error('登录服务暂未开放')
}

export async function loginWithWechat() {
  requireAccountService()
  // #ifdef MP-WEIXIN
  const code = await new Promise<string>((resolve, reject) => uni.login({
    provider: 'weixin',
    success: res => res.code ? resolve(res.code) : reject(new Error('微信未返回登录凭证')),
    fail: () => reject(new Error('微信登录失败，请稍后重试')),
  }))
  const { data } = await request<unknown>('/wxapi/wxlogin', { method: 'POST', data: { code } })
  // 后端必须返回 {token, user}；不接受上游仅返回 OpenID 的身份标识协议。
  useSessionStore().setSession(data)
  return
  // #endif
  // #ifndef MP-WEIXIN
  throw new Error('请在微信小程序中登录')
  // #endif
}

export async function saveProfile(nickname: string, avatar: string) {
  requireAccountService()
  const name = nickname.trim()
  if (!name || Array.from(name).length > 32) throw new Error('昵称须为 1–32 个字符')
  const { data } = await request<unknown>('/wxapi/saveUserInfo', {
    method: 'POST', auth: true, data: { nickName: name, avatarUrl: avatar },
  })
  if (!isUserProfile(data)) throw new Error('服务返回的用户信息格式不正确')
  useSessionStore().updateUser(data)
}

export async function uploadAvatar(filePath: string): Promise<string> {
  requireAccountService()
  const session = useSessionStore()
  const token = session.token
  if (!token) throw new Error('请先登录')
  return new Promise((resolve, reject) => uni.uploadFile({
    url: `${apiBaseUrl}/wxapi/upload`, filePath, name: 'file', timeout: 15000,
    // 不手写 multipart Content-Type，由平台生成正确的 boundary。
    header: { Authorization: `Bearer ${token}` },
    success(res) {
      try {
        const raw: unknown = JSON.parse(res.data)
        if (res.statusCode === 401 || (raw && typeof raw === 'object' && 'code' in raw && raw.code === 401)) {
          if (session.token === token) session.clear()
          throw new Error('登录已过期，请重新登录')
        }
        const result = readResponse<unknown>(res.statusCode, raw)
        if (!('url' in result) || typeof result.url !== 'string' || !resourceUrl(result.url)) {
          throw new Error('上传服务未返回有效图片地址')
        }
        resolve(result.url)
      } catch (error) { reject(error) }
    },
    fail: () => reject(new Error('头像上传失败，请重试')),
  }))
}
