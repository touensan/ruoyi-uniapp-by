export const apiBaseUrl = (import.meta.env?.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '')
export const assetBaseUrl = (import.meta.env?.VITE_ASSET_BASE_URL ?? apiBaseUrl).trim().replace(/\/+$/, '')
export const wechatAuthEnabled = import.meta.env?.VITE_ENABLE_WECHAT_AUTH === 'true'

for (const url of [apiBaseUrl, assetBaseUrl]) {
  if (url && !/^https?:\/\/[^/\s?#@]+(?:\/[^\s?#]*)?$/i.test(url)) {
    throw new Error('服务地址必须是 HTTP(S) 地址，不能包含凭证、查询参数或片段')
  }
}
