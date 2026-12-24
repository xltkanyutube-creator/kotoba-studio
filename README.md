# Kotoba Studio · 独立网站版

本目录是可独立部署的 Next.js 应用。用户用邮箱注册，无需 ChatGPT 账号；不依赖 ChatGPT Sites 的登录、数据库或托管。

## 服务

- Next.js / React / TypeScript：页面与服务端接口。
- Supabase Auth：邮箱密码登录、注册时在原页面输入邮件验证码、密码重置。新密码至少7位且含英文字母和数字，不强制大小写组合。
- Supabase PostgreSQL：账号学习记录、乐观版本控制、原子用量预留。
- OpenAI API：出题、批改、追问和知识点整理；沿用现有密钥，服务端保存。
- Vercel 或其他支持 Node.js 的主机：独立托管。Resend 等 SMTP 服务负责正式注册邮件。

## 运行

1. 需要 Node.js 22.13 或以上版本。
2. `npm ci`。
3. 将 `.env.example` 复制为 `.env.local`，在本机填写自己的配置。不要上传 `.env.local`。
4. 在 Supabase SQL Editor 执行 `supabase/001_initial.sql`。
5. `npm run dev`，访问 `http://localhost:3001`。项目未配置时显示待开放页面，不会模拟登录或伪造AI回答。

完整后台设置与发布顺序见 [DEPLOYMENT.md](DEPLOYMENT.md)。

## 验证

`npm test` 验证实际迁移 SQL 的保存版本、账号区分、角色权限、额度控制，以及 HTTP 来源、请求大小与错误输出。

数据库测试使用 PGlite 的本地 PostgreSQL 引擎，不会访问生产数据库。`npm run typecheck` 检查类型；`npm run build` 构建网站。没有真实 Supabase 项目配置时，不能验证真实注册邮件、线上会话、远程数据库或付费模型调用。

## 数据与安全边界

- 每个服务端接口验证 Supabase 用户，要求邮箱已确认；不信任浏览器传入的 userId。
- 数据和用量表启用 RLS，同时撤销客户端角色访问权限；只有服务端 Secret / service_role 连接可读写。数据库函数仅允许 service_role 执行。
- 密钥只存环境变量；`NEXT_PUBLIC_` 只用于 Supabase URL 和 Publishable key。构建会拒绝把 Secret / service_role key 填进 Publishable 配置。
- 用量由数据库事务统一限制：每账号每天10次、全站每天50次、每账号每分钟3次、同账号一次一个模型调用。按 UTC 日重置，已预留的失败调用也计次。模型输出上限2500 tokens，AI请求55秒超时。
- 每日“次数上限”不是精确金额预算，仍需在 OpenAI 后台查看费用。公共注册还应设置 Supabase 的邮件/认证限流和 CAPTCHA 等防滥用措施。
- 用量日志保留近期7天，下一次调用时清理更早记录；不保存问题正文。Supabase基础设施日志和备份另按服务商设置管理。
- 学习快照带版本号，避免不同标签页静默覆盖。保存失败时提示导出备份后刷新；看到“已与云端同步”再离开。
- 本地版和旧 Sites 版数据不会自动合并。请导出 JSON，再在新账号导入；导入会覆盖新账号记录。
- 尚未实现自助注销邮箱账号；维护者可通过 Supabase Auth 后台删除用户，关联学习和用量数据会级联删除。没有收费订阅系统。

## 目录关系

上级目录仍是原本地版；`../online` 是此前 Sites 私有预览。本目录单独安装、构建和部署。不要把整个上级目录连同密钥、node_modules、.next 上传。
