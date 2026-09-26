/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string
  readonly VITE_ASSET_BASE_URL?: string
  readonly VITE_ENABLE_WECHAT_AUTH?: string
}

declare module 'uview-plus' {
  import type { Plugin } from 'vue'
  const plugin: Plugin
  export default plugin
}
