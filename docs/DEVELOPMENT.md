# 开发记录与逻辑原理

## 当前范围

项目名称：域动工坊小程序。微信小程序是主要运行端，H5 用于辅助开发。用户明确要求 Vue 3。后台统一使用 `touensan/ruoyi-go-by`，本轮只迁移小程序工程，未修改或部署 Go 后台。

2026-09-27 查阅 Go 项目：路由位于 `/api`，已有后台账号 `/login`、`/getInfo` 等接口。不能把后台账号登录直接当作微信 code 登录，也不能假设已有本项目的轮播、小程序推荐和微信身份绑定服务。

## 迁移决定

- 将上游 `WxProgram` 导入独立仓库，保留基线提交和 MIT 声明。移除复制进源码的 uView 2，使用 npm 的 uview-plus 3，保留 ColorUI 样式和静态资源。
- 7 个业务页面使用 `<script setup lang="ts">`，入口使用 `createSSRApp`，Pinia 管理会话。移除 `Vue.prototype`、旧全局 mixin、无用定时器和不存在的组件/事件。
- 首页负责组合内容模块；`ProgramCard` 通过 `program`、`expanded` props 展示项目；`MiniappList` 通过 `items` props 展示推荐内容，二者不负责请求。`useContent` 为各列表管理加载、错误、重试状态。
- 请求使用 `uni.request` 回调 API，避免 Vue 2 的 `[error, response]` Promise 约定。HTTP 状态和业务 `code` 都检查，成功码兼容上游的 0/200；列表进一步校验数组/对象形状并规范字段。
- API 与图片资源地址分开配置，避免旧代码把线上图片域名与本地接口混用。空配置拒绝请求，不默认访问第三方演示后台。
- 缓存采用 `ydgf.session.v1`，损坏缓存按未登录处理，写入失败保留原会话。只接受后端签发的 `{token, user}`，不把 OpenID 当凭证。旧请求返回 401 时只清理同一凭证，避免注销后来建立的新会话。
- 上传不手动覆盖 multipart boundary；上传或保存失败保留原头像和昵称。保存新昵称时携带现有头像，避免未换头像却提交空路径。
- 分享只包含公开首页路径，不携带 token/OpenID。移除上游广告 ID、插屏广告定时器、演示用户资料及未实现的菜单入口。
- 原推荐小程序数据没有可靠的目标 AppID/路径，删除无处理函数的“立即访问”按钮，保留内容展示；真实跳转在后续模型与接口确定后实现。

## 接口边界（待 Go 后台联调）

以下路径是迁移保留/拟定的客户端约定，**不表示 ruoyi-go-by 已提供这些接口**。`VITE_API_BASE_URL` 为不含 `/wxapi` 的前缀。若未来挂在 Go `/api` 下，可配置 `https://example.com/api`，最终路径仍应以实际后端路由为准。

| 请求 | 客户端用途 | 现状 |
| --- | --- | --- |
| GET `/wxapi/loadBaneer` | 轮播，保留上游拼写 | 原上游只读接口 |
| GET `/wxapi/loadNotice` | 公告 | 原上游只读接口 |
| GET `/wxapi/loadItems` | 小程序推荐内容 | 原上游只读接口 |
| GET `/wxapi/loadProgramms` | 开源项目推荐 | 原上游只读接口 |
| POST `/wxapi/wxlogin` | 微信 code 换会话 | 客户端要求 `{code:200,data:{token,user}}`，原上游只返回 OpenID，不能直接使用 |
| POST `/wxapi/saveUserInfo` | 保存头像/昵称 | Bearer 鉴权，服务端从凭证取得身份；禁止以客户端 OpenID 决定修改对象 |
| POST `/wxapi/upload` | 上传头像 | multipart `file` + Bearer；成功响应顶层含 `url` |

`user` 字段约定为 `{id: string|number, nickname: string, avatar: string}`。公共响应为 `{code: 200, msg?: string, data: ...}`。具体规范位于 `src/api/`。

`VITE_ENABLE_WECHAT_AUTH=false` 为默认值。后端完成 code 换取、身份绑定、有效凭证签发、服务端权限及上传校验并联调后，再启用；不能仅通过打开开关宣称完成登录。前端清理缓存仅为本地退出，服务器令牌撤销机制待后端确定。

## 里程碑

### 2026-09-27 — 源码导入和 Vue 3 基础升级

- 拉取完整 Gitee 上游参考源码；在 `touensan` 下创建公开 `ruoyi-uniapp-by` 仓库。
- 新增标准 npm CLI、环境配置、锁文件、严格 TypeScript、Pinia 与 Vue 3 兼容 UI 组件，迁移 7 页。
- 编译器采用 npm 正式版本 `3.0.0-5020620260917001`。Vue 3.4.21、Vite 5.2.8 受此工具链约束；不单独跳到 Vue 3.5/Pinia 3/Vite 新主版本。
- 已执行类型检查、Node 内置 4 项回归检查、微信小程序与 H5 生产构建。
- H5 浏览器检查：首页、个人页可打开；未配置服务时登录显示“登录服务暂未开放”；检查时没有捕获到 console error/warn。
- 微信开发者工具和真实微信账号/手机未验证；不能将构建通过描述为真机功能全部通过。

## 已知依赖问题

2026-09-27，`npm audit` 为 40 项（15 low / 12 moderate / 13 high），普通 `npm audit fix` 后数量未减少。主要包含 DCloud 固定的 Vite 5.2.8、ws 8.18.0、Intlify、PostCSS 及图片/开发工具依赖；vue-i18n 9.x 也已进入上游停止维护状态。

目前保持官方兼容组合，未使用强制升级、`legacy-peer-deps` 或覆盖 peer 依赖来掩盖问题。开发服务绑定回环地址仅缩小暴露面，不能消除漏洞。后续应跟进 DCloud 成套升级，并在实际部署前复查运行时影响；小程序与 H5 的暴露面不同，不能仅凭依赖分类宣称不受影响。

## 后续工作

1. 确定域动工坊实际业务、数据模型及后台管理需求。
2. 在 ruoyi-go-by 内开发对应业务接口与微信身份绑定，沿用后台统一权限模型。
3. 对齐客户端接口、鉴权、资源地址、分页及上传约束；补充真实后台集成验证。
4. 配置自有 AppID、HTTPS 合法域名、微信后台隐私声明，进行开发者工具与真机联调。
5. 复核依赖修复并完成发布前检查，再提交微信审核。
