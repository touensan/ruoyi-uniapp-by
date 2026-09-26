<script setup lang="ts">
import { onLaunch } from '@dcloudio/uni-app'

onLaunch(() => {
  // #ifdef MP-WEIXIN
  if (!uni.canIUse('getUpdateManager')) return
  const manager = uni.getUpdateManager()
  manager.onUpdateReady(() => uni.showModal({
    title: '更新提示', content: '新版本已准备好，是否重启小程序？',
    success: result => { if (result.confirm) manager.applyUpdate() },
  }))
  manager.onUpdateFailed(() => uni.showToast({ title: '更新下载失败，请稍后重试', icon: 'none' }))
  // #endif
})
</script>

<style lang="scss">
@import 'uview-plus/index.scss';
@import './colorui/main.css';
@import './colorui/icon.css';
page { background: #f8f8f8; color: #303133; }
.page-state { padding: 40rpx; text-align: center; color: #606266; }
.page-state button { margin-top: 20rpx; }
</style>
