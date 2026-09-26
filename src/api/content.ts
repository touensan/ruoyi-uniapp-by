import { request } from '../utils/request.ts'
import { resourceUrl } from '../utils/resource.ts'

export interface Banner { id: string | number; bannerImg: string; bannerTitle: string }
export interface Notice { id: string | number; noticeTitle: string; noticeDesc: string; noticeContent: string; createBy: string; createTime: string }
export interface Miniapp { id: string | number; itemName: string; itemDesc: string; itemContent: string }
export interface Program { id: string | number; programName: string; programTag: string; programImg: string; programContent: string }

const text = (value: unknown): string => typeof value === 'string' ? value : ''
const rowId = (row: Record<string, unknown>, index: number) =>
  typeof row.id === 'number' || typeof row.id === 'string' ? row.id : index

async function rows(path: string): Promise<Record<string, unknown>[]> {
  const { data } = await request<unknown>(path)
  if (!Array.isArray(data) || data.some(row => !row || typeof row !== 'object' || Array.isArray(row))) {
    throw new Error('内容数据格式不正确')
  }
  return data
}

// ponytail: 本轮保留上游只读路由以便迁移核对；Go 端联调时在本文件统一替换。
export async function getBanners(): Promise<Banner[]> {
  return (await rows('/wxapi/loadBaneer')).map((row, index) => ({
    id: rowId(row, index), bannerImg: resourceUrl(row.bannerImg), bannerTitle: text(row.bannerTitle),
  }))
}
export async function getNotices(): Promise<Notice[]> {
  return (await rows('/wxapi/loadNotice')).map((row, index) => ({
    id: rowId(row, index), noticeTitle: text(row.noticeTitle), noticeDesc: text(row.noticeDesc),
    noticeContent: text(row.noticeContent), createBy: text(row.createBy), createTime: text(row.createTime),
  }))
}
export async function getMiniapps(): Promise<Miniapp[]> {
  return (await rows('/wxapi/loadItems')).map((row, index) => ({
    id: rowId(row, index), itemName: text(row.itemName), itemDesc: text(row.itemDesc), itemContent: text(row.itemContent),
  }))
}
export async function getPrograms(): Promise<Program[]> {
  return (await rows('/wxapi/loadProgramms')).map((row, index) => ({
    id: rowId(row, index), programName: text(row.programName), programTag: text(row.programTag),
    programImg: resourceUrl(row.programImg), programContent: text(row.programContent),
  }))
}
