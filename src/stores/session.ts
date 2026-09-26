import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export interface UserProfile {
  id: string | number
  nickname: string
  avatar: string
}

interface Session { token: string; user: UserProfile }
const storageKey = 'ydgf.session.v1'

export function isUserProfile(value: unknown): value is UserProfile {
  if (!value || typeof value !== 'object') return false
  const user = value as Partial<UserProfile>
  return (typeof user.id === 'string' || typeof user.id === 'number') &&
    typeof user.nickname === 'string' && typeof user.avatar === 'string'
}

function isSession(value: unknown): value is Session {
  if (!value || typeof value !== 'object') return false
  const session = value as Partial<Session>
  return typeof session.token === 'string' && !!session.token.trim() &&
    !/[\s\r\n]/.test(session.token) && isUserProfile(session.user)
}

export const useSessionStore = defineStore('session', () => {
  let saved: unknown
  try { saved = uni.getStorageSync(storageKey) } catch { saved = null }
  const session = ref<Session | null>(isSession(saved) ? saved : null)
  const token = computed(() => session.value?.token ?? '')
  const user = computed(() => session.value?.user ?? null)
  const isLoggedIn = computed(() => !!token.value)

  function setSession(value: unknown) {
    if (!isSession(value)) throw new Error('登录服务未返回有效凭证与用户信息')
    // 先写缓存，失败时保留原有会话，避免界面与持久化状态不一致。
    uni.setStorageSync(storageKey, value)
    session.value = value
  }

  function updateUser(value: unknown) {
    if (!session.value || !isUserProfile(value)) throw new Error('用户信息无效，请重新登录')
    setSession({ token: token.value, user: value })
  }

  function clear() {
    uni.removeStorageSync(storageKey)
    session.value = null
  }

  return { token, user, isLoggedIn, setSession, updateUser, clear }
})
