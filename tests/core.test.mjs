import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createPinia, setActivePinia } from 'pinia'
import { readResponse, request } from '../src/utils/request.ts'
import { resourceUrl } from '../src/utils/resource.ts'
import { useSessionStore } from '../src/stores/session.ts'

test('响应只接受 HTTP 成功且业务成功的结构', () => {
  assert.deepEqual(readResponse(200, { code: 200, data: [1] }).data, [1])
  assert.equal(readResponse(200, { code: 0, data: null }).data, null)
  assert.throws(() => readResponse(503, { code: 200 }), /HTTP 503/)
  assert.throws(() => readResponse(200, { code: 403, msg: '无权限' }), /无权限/)
  for (const malformed of [null, 'html', {}, { code: '200' }]) {
    assert.throws(() => readResponse(200, malformed), /格式不正确/)
  }
})

test('图片地址正确合并前缀，拒绝脚本、协议相对地址与路径穿越', () => {
  assert.equal(resourceUrl('/profile/a.png', 'https://api.example.com/'), 'https://api.example.com/profile/a.png')
  assert.equal(resourceUrl('https://cdn.example.com/a.png', 'https://api.example.com'), 'https://cdn.example.com/a.png')
  for (const path of ['javascript:alert(1)', '//evil.example/a', '../secret', 'a/../b', 'data:image/png;base64,x', null]) {
    assert.equal(resourceUrl(path, 'https://api.example.com'), '')
  }
  assert.equal(resourceUrl('/profile/a.png', ''), '')
})

test('会话不接受 OpenID，损坏缓存按未登录处理；持久化失败不覆盖已有会话', () => {
  const storage = new Map([['ydgf.session.v1', '{broken-json']])
  globalThis.uni = {
    getStorageSync: key => storage.get(key),
    setStorageSync: (key, value) => storage.set(key, value),
    removeStorageSync: key => storage.delete(key),
  }
  setActivePinia(createPinia())
  const session = useSessionStore()
  const user = { id: 1, nickname: '测试用户', avatar: '/profile/a.png' }
  assert.equal(session.isLoggedIn, false)
  assert.throws(() => session.setSession({ openid: 'wx-user-id', ...user }), /有效凭证/)
  assert.throws(() => session.setSession({ token: 'bad\r\ntoken', user }), /有效凭证/)
  session.setSession({ token: 'server-issued-token', user })
  assert.equal(session.isLoggedIn, true)
  assert.equal(storage.get('ydgf.session.v1').token, 'server-issued-token')
  globalThis.uni.setStorageSync = () => { throw new Error('storage full') }
  assert.throws(() => session.updateUser({ ...user, nickname: '新昵称' }), /storage full/)
  assert.equal(session.user.nickname, '测试用户')
  session.clear()
  assert.equal(session.token, '')
  assert.equal(storage.has('ydgf.session.v1'), false)
})

test('未配置后台时不发出网络请求', async () => {
  globalThis.uni = { request: () => assert.fail('不应请求演示服务') }
  await assert.rejects(request('/wxapi/loadNotice'), /服务暂未开放/)
})
