<script setup lang="ts">
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useSessionStore } from '@/stores/session'
import { saveProfile, uploadAvatar } from '@/api/account'
import { resourceUrl } from '@/utils/resource'
import { showError } from '@/utils/request'

const session = useSessionStore()
const nickname = ref(session.user?.nickname ?? '')
const savedAvatar = ref(session.user?.avatar ?? '')
const preview = computed(() => resourceUrl(savedAvatar.value) || '/static/logo.png')
const uploading = ref(false)
const saving = ref(false)
onLoad(() => { if (!session.isLoggedIn) uni.switchTab({ url: '/pages/me/me' }) })
function cancel() { uni.navigateBack() }
async function chooseAvatar(event: { detail: { avatarUrl: string } }) {
  if (uploading.value || saving.value) return
  const filePath = event.detail?.avatarUrl
  if (!filePath) return
  uploading.value = true
  uni.showLoading({ title: '上传中', mask: true })
  try { savedAvatar.value = await uploadAvatar(filePath) }
  catch (error) { showError(error) }
  finally { uploading.value = false; uni.hideLoading() }
}
async function save() {
  if (saving.value || uploading.value) return
  saving.value = true
  uni.showLoading({ title: '保存中', mask: true })
  try { await saveProfile(nickname.value, savedAvatar.value); uni.navigateBack() }
  catch (error) { showError(error) }
  finally { saving.value = false; uni.hideLoading() }
}
</script>

<template>
  <view v-if="session.isLoggedIn" class="padding-xl">
    <button open-type="chooseAvatar" :disabled="uploading || saving" aria-label="选择头像" class="avatar-button" @chooseavatar="chooseAvatar">
      <up-avatar :src="preview" :size="80" />
    </button>
    <view class="margin-top-xl">
      <text>昵称</text>
      <input v-model="nickname" type="nickname" :maxlength="32" placeholder="请输入昵称" aria-label="昵称" class="nickname" />
    </view>
    <button class="margin-top-xl bg-blue" :loading="saving" :disabled="saving || uploading" @click="save">保存</button>
    <button class="margin-top" :disabled="saving || uploading" @click="cancel">取消</button>
  </view>
</template>

<style scoped>
.avatar-button { width: fit-content; padding: 0; border-radius: 50%; }
.nickname { margin-top: 20rpx; padding: 24rpx; height: 96rpx; background: white; border-radius: 8rpx; }
</style>
