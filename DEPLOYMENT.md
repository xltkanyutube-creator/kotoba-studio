# Kotoba Studio 独立网站上线操作指南

代码位置：`D:\kotoba-studio-v0\kotoba-studio-v0\independent`。

这份代码已把 ChatGPT Sites 专用登录和 D1 存储替换为 Supabase。真正上线还需要在你自己的服务账号中创建项目并填写配置；代码检查通过不等于真实注册、邮件和模型已联调通过。

## 一、需要开通什么

| 服务 | 用途 | 是否必须 |
| --- | --- | --- |
| Supabase（https://supabase.com/dashboard） | 用户邮箱登录、密码管理、PostgreSQL数据库 | 必须 |
| Vercel（https://vercel.com） | 托管网页与Next.js后端 | 本指南采用；也可迁到其他Node.js主机 |
| OpenAI API（https://platform.openai.com） | AI功能 | 已有密钥可沿用，账户需有余额 |
| Resend（https://resend.com）或其他正式SMTP服务 | 发送注册确认、找回密码邮件 | 面向普通公众注册时需要 |
| 一个你控制的域名 | Resend发信域名验证 | 采用Resend时需要；已有域名可复用 |
| GitHub（https://github.com） | 保存代码并让Vercel自动部署 | 本指南推荐；用Vercel CLI时可省略 |

网站地址可以先用 Vercel 分配的域名，不一定立即绑定自定义网站域名。但 Resend 正式发信需要验证你控制的发信域名，两件事不要混淆。套餐与费用以各服务后台为准，本次未替你注册、购买或开通付费订阅。

## 二、先建立Supabase项目

1. 打开 Supabase Dashboard，用你的邮箱或GitHub账号注册维护者账号。访客不需要注册Supabase后台，只注册你的Kotoba账号。
2. 点击 New project，名称填写 `kotoba-studio`，选择地区并设置数据库密码。地区尽量与网站函数部署地区接近，密码由你自行保管。
3. 项目就绪后进入 SQL Editor，创建新查询。
4. 用记事本打开本项目 `supabase\001_initial.sql`，完整复制到 SQL Editor 并执行。应建立 `kotoba_study`、`kotoba_ai_requests` 两张表和两个函数。
5. 在项目的 Connect / API Keys / Settings 相应入口查找：Project URL、Publishable key，以及仅服务端使用的 Secret key（也可用旧版 service_role key）。不同后台版本入口名称可能略有变化。
6. Secret / service_role key 只能用于 `SUPABASE_SERVICE_ROLE_KEY`。不要填到 `NEXT_PUBLIC_` 项，也不要发到聊天里。

数据库表启用RLS并禁止客户端直接访问；网站服务端在验证用户后读写。不要为了消除报错而关闭RLS或给anon/authenticated授予表写权限。

## 三、配置邮箱认证和邮件

在 Supabase Authentication 中：

1. 启用 Email（邮箱密码）登录与新用户注册。
2. 保持 Confirm email（验证邮箱）开启；网站会拒绝尚未确认邮箱的用户使用AI和记录接口。
3. Minimum password length设为7；Password Requirements选择Letters and numbers（英文字母和数字），不要选择必须同时有大小写的选项。已有密码不变。按后台能力配置认证频率限制和邮件发送上限。
4. URL Configuration 中，Site URL 先设为本地 `http://localhost:3001`；正式部署后必须改成你的线上 HTTPS 地址。
5. Redirect URLs 添加精确地址：
   - `http://localhost:3001/auth/callback`
   - `http://localhost:3001/auth/callback?next=reset`
   - `http://localhost:3001/auth/confirm`
   - 正式上线后把这三条按线上网址再添加一组。
6. 邮件模板（Authentication → Emails）使用以下内容，注册确认使用当前页面输入验证码；密码重置仍使用链接。保留模板中其他必要内容即可。

**Confirm signup / 注册确认（复制supabase/confirmation-email.html完整内容也可以）：**

```html
<h2>验证你的 Kotoba Studio 邮箱</h2>
<p>请回到注册页面，输入以下验证码：</p>
<p style="font-size:28px;font-weight:bold">{{ .Token }}</p>
```


注意：Supabase官方说明，新建Free项目若使用内置邮件，可能不能编辑邮件模板。若提示权限或套餐限制，需要先配置Custom SMTP / Send Email Hook，或选择支持的套餐；仅修改网页不会让旧链接邮件自动变成验证码。不要关闭Confirm email。

**Reset password / 重置密码：**

```html
<h2>重置 Kotoba Studio 密码</h2>
<p><a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery">设置新密码</a></p>
```

本地联调时Site URL用本地地址；公开上线前必须改成线上地址。测试与生产最好使用独立项目，避免邮件指向错误站点。代码也提供 `/auth/callback` 处理默认PKCE链接，但注册验证码无需跳转；重置密码的TokenHash模板支持跨浏览器验证。

**正式发信（Resend示例）：**

1. 注册Resend，在 Domains 添加你控制的域名或发信子域名。
2. 到域名DNS后台，按Resend页面提供的实际记录添加验证项；不要盲目删除原有邮件记录。等Resend显示 Verified。
3. 创建发信API key，仅复制到Supabase SMTP配置，不放进前端代码。
4. Supabase Authentication → Email / Notifications → SMTP Settings，启用 Custom SMTP。
5. 按Resend官方配置填写：Host=`smtp.resend.com`，Port=`465`，Username=`resend`，Password=Resend API key；Sender email使用已验证域名下的发信地址，Sender name填 `Kotoba Studio`。
6. 保存后，用不属于Supabase项目管理团队的邮箱测试注册与找回密码。

Supabase自带邮件用于测试，限制向项目团队成员以外的地址发送；不要关闭邮箱验证来绕过这个限制。正式邮件有各自发送额度，按后台实际限制配置。

## 四、在本机填写配置

在CMD逐行执行：

```bat
cd /d D:\kotoba-studio-v0\kotoba-studio-v0\independent
npm ci
copy .env.example .env.local
notepad .env.local
```

在记事本填写六项：

| 变量 | 填什么 | 可否放前端 |
| --- | --- | --- |
| NEXT_PUBLIC_SUPABASE_URL | Supabase项目URL | 可以 |
| NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY | 以sb_publishable_开头的Publishable key | 可以 |
| SUPABASE_SERVICE_ROLE_KEY | Supabase Secret key或旧service_role key | 不可以 |
| OPENAI_API_KEY | 你原来已有的OpenAI密钥 | 不可以 |
| OPENAI_MODEL | 先保留gpt-4.1-mini，需账户有调用权限 | 无需公开 |
| SITE_URL | 本地填http://localhost:3001；线上填正式HTTPS根网址 | 不是密钥 |

密钥由你从原来的本地配置中复制，不要通过聊天发送。`.env.local`已在忽略规则中，仍需在上传前确认没有混入。

保存后：

```bat
npm run dev
```

浏览器打开 `http://localhost:3001`。先测试真实邮箱注册和验证，再测试出题、批改、追问和保存。没有配置服务时页面只显示尚未开放，不会假装调用成功。

## 五、把独立版部署到Vercel

推荐GitHub导入，避免误传上级目录中的密钥。

1. 在GitHub创建一个私有空仓库，例如 `kotoba-studio`。
2. 上传本项目的**源码包**并提交。解压后的顶层应能看到 `package.json`、`app`、`lib`、`supabase` 和 `.env.example`。不要上传 `node_modules`、`.next`、`.env.local`、旧版online目录。可直接使用本次提供的干净ZIP源码包。
3. Vercel用维护者账号登录，选择 Add New → Project → Import Git Repository，导入刚才的仓库。
4. Framework Preset选择Next.js。若独立版文件就在仓库根目录，Root Directory留根目录；如果上传的是包含independent的完整仓库，则必须选independent。
5. Build Command用 `npm run build`；输出目录使用Next.js默认设置，不要改为静态导出。
6. Environment Variables中添加上表六项。前两项为公开项目配置；`SUPABASE_SERVICE_ROLE_KEY`、`OPENAI_API_KEY`必须设为敏感/Secret，仅服务端使用。
7. 首次可以先不填写SITE_URL以便拿到分配网址：页面可部署，但登录和写入尚不可用。拿到固定生产网址后，在环境变量中把SITE_URL设成 `https://你的项目.vercel.app`，选择Production，重新部署。也可以在首次部署前先确定项目域名并填写准确地址。
8. 同时回Supabase，把Site URL改成这个正式网址，并添加对应的回调地址。不要把变化中的预览部署域名直接用作正式地址。
9. 重新部署后，在Vercel确认生产站点的Deployment Protection没有限制普通访客；保留Supabase邮箱登录作为应用自己的访问验证。
10. 如需自定义域名，在Vercel Domains添加，并按它提示配置DNS；随后同步修改SITE_URL、Supabase Site URL和回调地址，再部署一次。

Vercel变量修改只对后续部署生效。`NEXT_PUBLIC_`变量会进入浏览器构建，因此尤其不能误填服务端密钥。`SITE_URL`要填网址根地址，不要加路径、账号密码或查询参数。

## 六、公开前逐项验收

- [ ] 用不在项目团队中的新邮箱注册，收到数字验证码，在原注册页输入后进入工作台；之后邮箱＋密码登录。
- [ ] 忘记密码邮件能打开新密码页面，旧密码失效、新密码可登录。
- [ ] 账号A创建一条知识点，退出后账号B看不到。
- [ ] 完成出题→批改→追问→知识点保存；刷新与另一个设备登录后记录仍在。
- [ ] 两个标签页编辑同一记录时，旧版本不能静默覆盖新版本，提示导出备份后刷新。
- [ ] 未登录请求 `/api/state` 与AI接口会拒绝，浏览器不能直接访问数据库表或用量函数。
- [ ] 连续请求、每日用户上限和全站上限会被拦截。失败的已预留模型请求也计次。
- [ ] 模型额度不足或网络错误时显示提示，页面不会一直加载。
- [ ] 检查OpenAI费用，设置费用提醒；次数限制不等于精确金额预算。
- [ ] Supabase启用认证/邮件限流；公开推广前配置它支持的验证码保护。验证码开启后还需接入前端captchaToken，本版尚未提供验证码组件，不要只在后台开启后就认为注册已经可用。
- [ ] 阅读隐私页，补齐实际维护者联系渠道后再正式推广。自助注销尚未实现，暂由维护者后台处理。
- [ ] 导出本地版旧数据，再导入新账号；导入会覆盖该账号当前记录。

## 七、目前验证范围

已提供本地数据库与HTTP安全测试、类型检查及生产构建。没有你的Supabase项目和SMTP配置，因此尚不能验证真实用户邮件、真实远程数据库、线上会话刷新以及真实AI返回。部署后仍需完成上面的联调清单。

旧ChatGPT Sites私有预览保持不变，不会因为运行这个独立版自动公开或迁移数据。

## 官方参考

- Supabase Next.js登录：https://supabase.com/docs/guides/getting-started/tutorials/with-nextjs
- Supabase SMTP限制：https://supabase.com/docs/guides/auth/auth-smtp
- Resend与Supabase SMTP配置：https://resend.com/docs/send-with-supabase-smtp
- Next.js部署到Vercel：https://vercel.com/docs/frameworks/full-stack/nextjs
- Vercel环境变量：https://vercel.com/docs/environment-variables/managing-environment-variables
