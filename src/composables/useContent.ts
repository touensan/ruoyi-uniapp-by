import { ref, shallowRef } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

export function useContent<T>(load: () => Promise<T>, initial: T) {
  const data = shallowRef(initial)
  const loading = ref(false)
  const error = ref('')
  async function reload() {
    if (loading.value) return
    loading.value = true
    error.value = ''
    try { data.value = await load() }
    catch (cause) { error.value = cause instanceof Error ? cause.message : '内容加载失败' }
    finally { loading.value = false }
  }
  onLoad(reload)
  return { data, loading, error, reload }
}
