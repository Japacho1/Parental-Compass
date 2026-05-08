# MotherKeya

A comprehensive pregnancy and baby care mobile app built with Expo (React Native). Tracks pregnancy week-by-week, manages multiple baby profiles, handles vaccination schedules, records growth data, provides an AI-powered chatbot (Gemini), stores emergency contacts, and supports offline-first usage with AsyncStorage.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Required env: `AI_INTEGRATIONS_GEMINI_BASE_URL`, `AI_INTEGRATIONS_GEMINI_API_KEY` — Gemini AI proxy

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Mobile: Expo (React Native), expo-router, AsyncStorage, react-native-reanimated
- API: Express 5 with SSE streaming for Gemini chat
- DB: PostgreSQL + Drizzle ORM (conversations and messages tables)
- AI: Gemini 2.5 Flash via `@workspace/integrations-gemini-ai`
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- Fonts: Inter via `@expo-google-fonts/inter`

## Where things live

- `artifacts/mobile/` — Expo React Native app
  - `app/_layout.tsx` — Root layout with AppProvider, QueryClient, fonts
  - `app/(auth)/` — Welcome onboarding + login/register screens
  - `app/(tabs)/` — 5-tab main navigation (Home, Pregnancy, Babies, Health, AI Chat)
  - `app/baby/[id].tsx` — Baby detail (overview, vaccines, feeding, sleep, milestones)
  - `app/baby/add.tsx` — Add baby profile form
  - `app/pregnancy/setup.tsx` — Pregnancy tracking setup
  - `app/emergency.tsx` — Emergency contacts + danger signs + first aid
  - `app/settings.tsx` — User settings + account
  - `contexts/AppContext.tsx` — Central state (AsyncStorage-backed)
  - `data/weeklyData.ts` — Pregnancy week data + vaccine schedules + offline FAQs
  - `constants/colors.ts` — Warm rose/teal theme with dark mode
- `artifacts/api-server/src/routes/gemini/` — Gemini conversation + SSE streaming routes
- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for API contracts)
- `lib/db/src/schema/` — Drizzle ORM schema (conversations + messages tables)
- `lib/integrations-gemini-ai/` — Gemini AI SDK wrapper

## Architecture decisions

- **Offline-first with AsyncStorage**: All user data (babies, pregnancies, emergency contacts, feedings, sleep, milestones) stored locally. No user accounts required; guest mode available.
- **SSE streaming for AI chat**: Gemini responses stream via Server-Sent Events (SSE). Client uses `fetch + ReadableStream` (not Orval hooks) since SSE can't be typed by Orval.
- **Vaccine schedules auto-generated**: When adding a baby, a full WHO-aligned vaccine schedule is generated from the birth date and stored locally.
- **Fallback offline FAQs**: Chat screen falls back to a curated FAQ list when network is unavailable.
- **Dual conversation management**: API creates/manages conversation records in Postgres for Gemini chat history, while all baby/pregnancy data stays offline.

## Product

- Welcome onboarding with 3-slide carousel
- Guest mode (no signup required) + email/password registration (stored locally)
- Home dashboard with pregnancy progress card, baby quick-access, daily tips
- Pregnancy tracker: week-by-week development info, trimester progress, due date countdown
- Baby profiles: multiple babies, growth charts, feeding/sleep logs, milestones tracker
- Health hub: vaccine schedules (upcoming/completed/overdue), growth history, medical records
- AI chatbot powered by Gemini 2.5 Flash with MamaCare system prompt
- Emergency center: quick-dial contacts, pregnancy/baby danger signs, first aid guides
- Settings: profile, logout, about

## User preferences

- Warm caring color palette: primary #E8637A (rose), accent #5BB8A6 (teal), background #FFF9F8
- Full dark mode support

## Gotchas

- Always run `pnpm --filter @workspace/db run push` after schema changes
- Run `pnpm --filter @workspace/api-spec run codegen` after updating the OpenAPI spec
- The `EXPO_PUBLIC_DOMAIN` env var must be set for the AI chat fetch to work in Expo
- SSE chat endpoint (`POST /api/gemini/conversations/:id/messages`) must be called with `fetch`, not a generated hook

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
