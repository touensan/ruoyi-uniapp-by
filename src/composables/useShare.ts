import { onShareAppMessage, onShareTimeline } from '@dcloudio/uni-app'

export function useShare() {
  // 分享路径不携带 token、OpenID 或用户资料。
  onShareAppMessage(() => ({ title: '域动工坊', path: '/pages/index/index' }))
  onShareTimeline(() => ({ title: '域动工坊' }))
}
