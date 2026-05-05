# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start development server at http://localhost:3000
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint

npx prisma migrate dev --name <migration_name>   # Create and apply a migration
npx prisma generate                              # Regenerate Prisma client after schema changes
npx prisma studio                                # Open Prisma database GUI
```

## Architecture

**Next.js 14 App Router** project using TypeScript, Tailwind CSS v4, and Prisma 5 with SQLite.

### Key details

- **Routing:** App Router under `src/app/`. All pages are Server Components by default; add `"use client"` only when needed.
- **Database:** SQLite via Prisma 5. Schema at `prisma/schema.prisma`, DB file at `prisma/dev.db` (gitignored). Connection string in `.env` (`DATABASE_URL=file:./dev.db`).
- **Prisma client:** Singleton exported from `src/lib/prisma.ts` — always import from here to avoid multiple client instances in dev.
- **Styling:** Tailwind CSS v4. No `tailwind.config.js` — configuration is done via CSS. The entry point is `src/app/globals.css` which uses `@import "tailwindcss"`.
- **Path alias:** `@/*` maps to `src/*`.

### Node.js version note

Prisma 5 is used (not 6/7) because the current Node.js version is 20.9.0. Prisma 6+ requires Node 20.19+.

## Project Rules

1. 스타일링은 Tailwind CSS 유틸리티 클래스만 사용한다 (커스텀 CSS 금지).
2. 모든 컴포넌트는 함수형으로 작성한다.
3. Props는 `interface`로 정의한다.
4. API 호출은 반드시 `try-catch`로 에러를 처리한다.
5. 데이터베이스 쿼리는 Prisma만 사용한다 (raw SQL 사용 금지).
6. `.env` 파일은 절대 git에 커밋하지 않는다 (`.gitignore`에 등록되어 있음).
