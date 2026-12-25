# Kotoba Studio

[English](README.md) | [日本語](README.ja.md) | **简体中文**

将个人知识点、中译日练习、AI 批改和追问连接起来的日语学习产品原型。

**[在线体验](https://kotoba-studio-seven.vercel.app)** · [登录](https://kotoba-studio-seven.vercel.app/login)

网站独立部署在 Vercel，使用网站自己的邮箱账号，无需 ChatGPT、GitHub 或 Vercel 账号。目前界面和学习解释使用中文，例句使用日语。三语 README 是项目介绍文档，不代表界面已经支持三种语言。

## 背景与流程

个人学习中，词汇记录、语法解释、练习和批改反馈经常分散在不同地方。本项目将它们连接起来：

**记录知识点 → 生成练习 → 自己翻译 → AI 批改 → 围绕题目追问 → 保存新知识 → 回顾。**

需求来自项目负责人的学习经历和实际试用反馈，尚未通过大规模用户调研验证。

## 已实现的功能

- 管理词汇和语法知识点，根据选中的知识点及日语水平生成翻译练习。
- 提供语法、自然度、礼貌程度方面的 AI 反馈，以及分数、参考译文和解释。
- 携带当前题目、作答、批改反馈和已有讨论向 AI 追问。
- 将有价值的 AI 回答整理为知识点，编辑确认后保存；在练习页选中文字也可以添加知识点。
- 按账号将练习、答案、批改和讨论保存到云端。
- 查看历史练习，筛选含低于 80 分作答的记录，导出及导入 JSON 备份。**导入会替换当前账号的学习记录。**
- 注册时在当前页面输入邮箱验证码，之后用邮箱和密码登录。新密码至少 7 位，含英文字母和数字，不强制同时包含大小写；密码本身仍区分大小写。

## 架构与技术栈

```mermaid
flowchart LR
    Browser[浏览器：React 界面] -->|HTTPS / JSON| Server[Vercel 上的 Next.js 接口]
    Browser -->|身份认证| Auth[Supabase Auth]
    Server -->|验证用户会话| Auth
    Server -->|按账号读写与预留用量| DB[(Supabase PostgreSQL)]
    Server -->|HTTPS：服务端密钥| AI[OpenAI API]
```

| 层次 | 技术及职责 |
| --- | --- |
| 前端 | React 19、TypeScript、CSS、Lucide 图标 |
| 服务端 | Next.js 16 App Router 和路由接口 |
| 账号 | Supabase Auth；自定义 SMTP 发送邮件 |
| 数据 | Supabase PostgreSQL；Zod 校验学习数据 |
| AI | OpenAI API，通过 `OPENAI_MODEL` 配置模型 |
| 托管 | Vercel；GitHub 保存源码并触发部署 |
| 验证 | Node.js 测试运行器、PGlite、TypeScript、生产构建 |

以批改为例：浏览器向 `/api/review` 发送中文题目、日语答案、目标知识点和水平；服务端验证访问权限、预留用量、调用模型并检查必要返回字段，再返回 JSON。前端通过 `/api/state` 保存更新后的学习快照。

`app/` 包含界面和接口，`lib/` 包含 AI、认证、HTTP 和数据校验逻辑，`supabase/001_initial.sql` 定义表和数据库函数，`tests/` 保存自动化测试。

## 个人贡献与 AI 协作

项目负责人负责发现学习问题、整理需求、设计学习流程、实际试用及提出具体反馈。AI 工具辅助生成代码、排查错误、编写文档和配置部署。这是 AI 协作开发的原型，不将全部代码描述为本人独立手写。

一个迭代例子是：AI 曾为了更正式的表达，替换掉正在考察的目标语法。之后调整批改提示词，要求在适用情况下保留目标语法，区分实际错误与可选优化，并解释目标语法与题目场景的冲突。提示词不能保证批改始终准确或评分稳定。

## 当前状态与限制

- 已独立部署，项目负责人已确认线上登录和 AI 可用；跨设备保存、找回密码及完整学习流程仍需系统性线上验收。
- 接口要求邮箱已验证的用户。学习及用量表启用 RLS 并禁止客户端直接访问；服务端使用特权密钥，并按账号限制读写范围。密钥存于环境变量，仅 Supabase URL 和公开密钥使用 `NEXT_PUBLIC_`。
- 数据库统一限制：每账号每天 10 次 AI 请求、全站每天 50 次、每账号每分钟 3 次，同账号一次只能有一个待完成请求。按 UTC 日重置，预留后的失败请求也计次；模型请求 55 秒超时。次数限制**不等于金额预算上限**。
- 学习快照通过版本检查避免多个标签页静默覆盖。用量记录不存题目正文，后续请求会清理超过 7 天的记录。
- AI 解释和评分可能出错。JSON 导入经校验和确认后替换记录；旧本地版及 Sites 版数据不会自动迁移。
- 尚无付费订阅和自助注销功能；生产 CAPTCHA 接入和更大规模的事务邮件发送仍待完善。GitHub 仓库保持私有，源码访问需要权限，网站可公开访问。

## 本地运行

需要 **Node.js 22.13 或以上**、Supabase 项目、SMTP 配置，以及有可用额度的 OpenAI API 账号。

```sh
npm ci
```

将 `.env.example` 复制为 `.env.local`，填写配置：

| 变量 | 用途 |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase 项目地址 |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | 浏览器公开密钥，不能填特权密钥 |
| `SUPABASE_SERVICE_ROLE_KEY` | 仅服务端使用的 Supabase 特权密钥 |
| `OPENAI_API_KEY` | 仅服务端使用的模型 API 密钥 |
| `OPENAI_MODEL` | 模型名称 |
| `SITE_URL` | 网站规范根地址，本地为 `http://localhost:3001` |

在 Supabase SQL Editor 执行 `supabase/001_initial.sql`，按[部署说明](DEPLOYMENT.md)配置包含 `{{ .Token }}` 的注册邮件、密码规则、SMTP 和认证地址。

```sh
npm run dev
```

打开 `http://localhost:3001`。不要提交 `.env.local`。正式部署时，在 Vercel 设置环境变量，并在 Supabase 设置对应的线上地址。

## 验证方式

```sh
npm test
npm run typecheck
npm run build
```

测试覆盖注册规则、HTTP 校验和错误处理，以及数据库权限、账号隔离、版本冲突和用量限制。数据库测试使用本地 PGlite，不访问生产数据；不能代替真实邮件、浏览器会话和 AI 质量验证。
