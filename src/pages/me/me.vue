<script setup lang="ts">
import { ref, computed } from 'vue'
import { useSessionStore } from '@/stores/session'
import { loginWithWechat } from '@/api/account'
import { showError } from '@/utils/request'
import { resourceUrl } from '@/utils/resource'
import { useShare } from '@/composables/useShare'

useShare()
const session = useSessionStore()
const busy = ref(false)
const avatar = computed(() => resourceUrl(session.user?.avatar) || '/static/logo.png')
function navigate(url: string) { uni.navigateTo({ url }) }
function about() { uni.switchTab({ url: '/pages/about/about' }) }
async function login() {
  if (busy.value) return
  if (session.isLoggedIn) return navigate('/pages/me/userinfo')
  busy.value = true
  uni.showLoading({ title: '登录中', mask: true })
  try { await loginWithWechat(); navigate('/pages/me/userinfo') }
  catch (error) { showError(error) }
  finally { busy.value = false; uni.hideLoading() }
}
function logout() {
  uni.showModal({
    title: '退出登录', content: '确定要退出当前账号吗？',
    success: result => {
      if (!result.confirm) return
      try { session.clear(); uni.showToast({ title: '已退出登录', icon: 'none' }) }
      catch (error) { showError(error) }
    },
  })
}
</script>

<template>
  <view>
    <view class="profile">
      <up-avatar :src="avatar" :size="80" />
      <view class="margin-tb">{{ session.user?.nickname || (session.isLoggedIn ? '未设置昵称' : '欢迎来到域动工坊') }}</view>
      <button size="mini" :loading="busy" :disabled="busy" @click="login">{{ session.isLoggedIn ? '编辑资料' : '微信登录' }}</button>
    </view>
    <up-cell-group>
      <up-cell title="通知公告" is-link @click="navigate('/pages/me/mynotice/mynotice')" />
      <up-cell title="关于域动工坊" is-link @click="about" />
    </up-cell-group>
    <!-- #ifdef MP-WEIXIN -->
    <button class="margin" open-type="feedback">意见反馈</button>
    <!-- #endif -->
    <button v-if="session.isLoggedIn" class="margin" @click="logout">退出登录</button>
  </view>
</template>

<style scoped>
.profile { display: flex; flex-direction: column; align-items: center; padding: 64rpx 32rpx; background: #eaf2ff; }
</style>
