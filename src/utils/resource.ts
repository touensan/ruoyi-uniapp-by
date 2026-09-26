import { assetBaseUrl } from '../config.ts'

export function resourceUrl(value: unknown, base = assetBaseUrl): string {
  if (typeof value !== 'string' || !value.trim()) return ''
  const path = value.trim()
  if (/^https?:\/\/[^/\s@]+(?:\/[^\s]*)?$/i.test(path)) return path
  if (/[\\\s]/.test(path) || path.startsWith('//') || /[:?#]/.test(path) || path.split('/').includes('..')) return ''
  return base ? `${base.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}` : ''
}
