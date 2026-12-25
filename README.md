# Kotoba Studio

**English** | [日本語](README.ja.md) | [简体中文](README.zh-CN.md)

A Japanese-learning web prototype connecting personal study notes, Chinese-to-Japanese translation practice, AI feedback, and follow-up questions.

**[Try the live website](https://kotoba-studio-seven.vercel.app)** · [Sign in](https://kotoba-studio-seven.vercel.app/login)

Visitors use this website's email accounts; no ChatGPT, GitHub, or Vercel account is required. The application interface and explanations are currently in Chinese, with Japanese examples. Translated documentation does not mean the application has a multilingual interface.

## Background and workflow

During personal Japanese study, vocabulary notes, grammar explanations, exercises, and corrections often ended up in different places. This prototype connects them:

**Record knowledge → generate practice → translate → receive AI feedback → ask questions → save new knowledge → review.**

Requirements came from the project owner's learning experience and hands-on feedback, rather than a large user study.

## Implemented features

- Manage vocabulary and grammar notes; generate translation exercises from selected notes and proficiency level.
- Receive grammar, naturalness, and politeness feedback, a score, a reference translation, and explanations.
- Ask follow-up questions with the current exercise, answer, feedback, and discussion as context.
- Turn useful AI answers into editable knowledge notes before saving; select text in the practice view to add a note.
- Save sessions, answers, feedback, and discussions to the signed-in account in the cloud.
- Review previous sessions, filter sessions containing answers below 80 points, and export/import JSON backups. **Import replaces the account's learning records.**
- Register using an email code entered on the same page, then sign in with email and password. New passwords require at least seven characters including an English letter and a digit; both uppercase and lowercase are not required together. Passwords remain case-sensitive.

## Architecture and technology

```mermaid
flowchart LR
    Browser[Browser: React UI] -->|HTTPS / JSON| Server[Next.js routes on Vercel]
    Browser -->|Authentication| Auth[Supabase Auth]
    Server -->|Verify session| Auth
    Server -->|Account data and usage reservations| DB[(Supabase PostgreSQL)]
    Server -->|HTTPS: server-side API key| AI[OpenAI API]
```

| Layer | Technology / responsibility |
| --- | --- |
| Frontend | React 19, TypeScript, CSS, Lucide icons |
| Server | Next.js 16 App Router and route handlers |
| Accounts | Supabase Auth; custom SMTP for email delivery |
| Data | Supabase PostgreSQL; Zod validates study data |
| AI | OpenAI API; model configured through `OPENAI_MODEL` |
| Hosting | Vercel; GitHub stores source and triggers deployment |
| Checks | Node.js test runner, PGlite, TypeScript, production build |

For a review, the browser sends the Chinese prompt, learner's answer, target knowledge point, and level to `/api/review`. The server verifies access, reserves usage, calls the model, checks required response fields, and returns JSON. The frontend saves the updated learning snapshot through `/api/state`.

`app/` contains UI and routes; `lib/` contains AI, authentication, HTTP, and validation helpers; `supabase/001_initial.sql` defines database tables and functions; `tests/` contains automated checks.

## Personal contribution and AI collaboration

The project owner identified learning problems, defined requirements and the learning flow, tested the application, and provided concrete feedback for iteration. AI tools assisted with code generation, debugging, documentation, and deployment setup. This is an AI-assisted prototype, not a claim that the owner manually wrote all the code.

For example, feedback once replaced the grammar being practiced with a more formal expression. The review prompt was adjusted to retain the target grammar where appropriate, distinguish errors from optional improvements, and explain conflicts between the target grammar and the scenario. Prompt instructions do not guarantee accurate or consistent grading.

## Status and limitations

- Independently deployed; the owner has confirmed production sign-in and AI functionality. Cross-device persistence, password recovery, and the complete learning workflow still need systematic production acceptance testing.
- Routes require a verified user. Study and usage tables enable RLS and deny direct client access; the server uses a privileged key and enforces account scoping. Secrets stay in environment variables; only the Supabase URL and publishable key use `NEXT_PUBLIC_`.
- Database-backed limits: 10 AI requests per account/day, 50 globally/day, 3 per account/minute, and one pending request per account. Days use UTC; failed requests count after reservation. Model calls time out after 55 seconds. Request limits are **not a monetary spending cap**.
- Snapshot version checks prevent silent overwrites between tabs. Usage records exclude question text and are pruned beyond seven days on later requests.
- AI explanations and scores may be wrong. JSON imports are validated and replace records after confirmation. Older local/Sites data does not migrate automatically.
- No paid subscriptions or self-service account deletion. Production CAPTCHA integration and larger-scale transactional email delivery remain future work. The GitHub repository is private and requires permission to view, while the website is publicly reachable.

## Run locally

Requires **Node.js 22.13 or later**, a Supabase project, SMTP configuration, and an OpenAI API account with available credits.

```sh
npm ci
```

Copy `.env.example` to `.env.local` and fill in your configuration:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public browser key; never a privileged key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only Supabase privileged key |
| `OPENAI_API_KEY` | Server-only model API key |
| `OPENAI_MODEL` | Model identifier |
| `SITE_URL` | Canonical origin; locally `http://localhost:3001` |

Execute `supabase/001_initial.sql` in the Supabase SQL Editor. Configure email confirmation with `{{ .Token }}`, password rules, SMTP, and authentication URLs following the [deployment guide (Chinese)](DEPLOYMENT.md).

```sh
npm run dev
```

Open `http://localhost:3001`. Never commit `.env.local`. For production, set environment variables in Vercel and the corresponding public URLs in Supabase.

## Verification

```sh
npm test
npm run typecheck
npm run build
```

Tests cover registration rules, HTTP validation/error handling, database permissions, account separation, version conflicts, and quotas. Database tests use local PGlite, not production data. They do not replace testing real email delivery, browser sessions, or model quality.
