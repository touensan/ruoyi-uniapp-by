# 域动工坊 · ruoyi-uniapp-by

以微信小程序为主要目标的 uni-app 前端，采用 **Vue 3 + TypeScript + Vite + Pinia + uview-plus**。后台前后端计划使用 [touensan/ruoyi-go-by](https://github.com/touensan/ruoyi-go-by)。

当前完成源码导入与 Vue 3 工程迁移；**尚未完成 Go 后台业务接入、微信真机联调或小程序发布**。未配置服务时可以浏览页面框架，不请求原作者的演示后台，也不生成假的业务数据。

## 开始开发

[从 GitHub 下载源码 ZIP](https://github.com/touensan/ruoyi-uniapp-by/archive/refs/heads/main.zip)。如果在中国大陆访问 GitHub 时下载缓慢或连接不稳定，可改用[夸克网盘备用下载](https://pan.quark.cn/s/9cf1a2cea2f0)。

需要 Node.js 22.18+（本次使用 24.19.0）、npm、微信开发者工具。

```bash
npm ci
cp .env.example .env.local
npm run dev:mp-weixin
```

PowerShell 可使用 `Copy-Item .env.example .env.local`。微信开发者工具导入 `dist/dev/mp-weixin`；生产构建运行 `npm run build:mp-weixin`，导入 `dist/build/mp-weixin`。

将 `src/manifest.json` 中的 `mp-weixin.appid` 从 `touristappid` 替换为你自己的微信 AppID。游客模式仅用于查看页面，无法完成真实微信登录。AppSecret 只配置在后端，不得写入前端。

`.env.local` 中设置服务与图片地址；发布时使用独立的 `.env.production.local`。环境文件已被 Git 忽略，`VITE_*` 会被打进客户端，不能包含密钥。后续真实微信请求需配置 HTTPS 合法域名及上传域名；清单默认保留域名校验。

```bash
npm run dev:h5          # 浏览器辅助开发
npm run type-check      # 严格 TypeScript 检查
npm test               # Node 内置回归检查
npm run check          # 类型 + 回归 + 微信小程序/H5 生产构建
```

## 自建小程序后端（可选）

本地预览页面无需购买服务器。计划自行部署配套后端时，再准备服务器和 HTTPS 域名。

**如果还没买服务器，我们极力推荐[雨云](https://www.rainyun.com/awa_?s=ruoyiuniappby)。**

[![雨云新人优惠，邀请码 awa](docs/images/rainyun-offer.png)](https://www.rainyun.com/awa_?s=ruoyiuniappby)

[前往雨云注册](https://www.rainyun.com/awa_?s=ruoyiuniappby)（推广链接），邀请码 **`awa`**。注册未满 3 个月并绑定微信的用户可按[活动规则](https://www.rainyun.com/docs/platform/reward/agent)领取首月五折券，适用产品和实际折扣以结算页为准。

## 版本选择

| 依赖 | 当前锁定版本 | 原因 |
| --- | --- | --- |
| uni-app 编译器及平台包 | 3.0.0-5020620260917001（5.26） | 本次查询 npm 可用的最新正式版本，所有 DCloud 平台/编译器包同版 |
| Vue / runtime-core | 3.4.21 | 与此版 uni-app 内置编译器及小程序运行时对齐 |
| Vite | 5.2.8 | 此版 `@dcloudio/vite-plugin-uni` 的精确 peer 约束 |
| TypeScript / vue-tsc | 5.9.3 / 3.3.11 | 业务源码严格类型检查 |
| Pinia | 2.1.7 | uni-app 官方说明的 Vue 3 兼容版本；Pinia 3 要求更新的 Vue |
| uview-plus | 3.8.125 | 替换仅支持 Vue 2 的本地 uView 2 副本 |

选择优先满足小程序编译器兼容性。当前并非每个包各自的最新主版本。依赖由 `package-lock.json` 锁定；升级 DCloud 包应整组更新，随后运行 `npm run check`。参考 [uni-app CLI 文档](https://uniapp.dcloud.net.cn/quickstart-cli.html)、[官方 Vue 3 模板](https://github.com/dcloudio/uni-preset-vue/tree/vite-ts)、[Pinia 说明](https://uniapp.dcloud.net.cn/tutorial/vue3-pinia.html)、[uview-plus 迁移指南](https://uview-plus.jiangruyi.com/components/changeGuide.html)。

**已知依赖限制：** 2026-09-27 的 `npm audit` 报告 40 项（13 high、12 moderate、15 low），包含官方工具链固定的 Vite、ws、PostCSS、Intlify 等直接/传递依赖。普通 `npm audit fix` 无法消除，不使用 `--force` 降级 DCloud 包或破坏 peer 关系。开发服务仅绑定 `127.0.0.1`；这不等于漏洞已修复。正式发布前须复核上游修复与实际影响，详见 [开发记录](docs/DEVELOPMENT.md)。

## 目录

```text
src/pages/          原有 7 个页面的 Vue 3 版本
src/components/     复用的项目卡片、小程序内容列表
src/api/            内容接口和待联调的账号协议
src/stores/         Pinia 会话与缓存
src/composables/    内容加载与不携带身份信息的分享
src/utils/          请求响应处理、资源地址校验
src/manifest.json   小程序配置与 AppID
docs/DEVELOPMENT.md 迁移原理、接口边界、里程碑与验证记录
```

## 上游来源与许可证

从 [rahman/AbuCoder-RuoYi-Vue-uniapp-wx](https://gitee.com/rahman/AbuCoder-RuoYi-Vue-uniapp-wx) 的 `WxProgram` 提取，源提交 `444a53ba6d586b99344318a45bb42f8d11885eb1`。本仓库首次提交保留导入基线，后续提交完成升级。原 Java 后台及后台管理前端保留在本地上游参考目录，未纳入本小程序仓库。

保留上游 [MIT License](LICENSE) 和作者致谢；ColorUI 样式与静态图片源自上述项目，uview-plus 通过 npm 安装并遵循其许可证。

问题反馈：[wsygxb@qq.com](mailto:wsygxb@qq.com)

<details>
<summary>微信</summary>

<img src="docs/contact/wechat-feedback.jpg" width="240" alt="微信二维码">

</details>
