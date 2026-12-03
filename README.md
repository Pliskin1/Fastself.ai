# fastself.ai

A fasting companion for Montenegro. One Expo codebase for iOS and Android, in Montenegrin.

## What the app does

For every day it answers two questions: what may I eat today, and when. It covers Orthodox fasting (Julian calendar),
Ramadan with voluntary Islamic fasts, and intermittent fasting (IF), alone or combined. The religious rule decides what
is eaten, the time window decides when; with several practices the windows intersect and the strictest food rule wins.

- **Danas:** a 24-hour dial with a countdown, what is allowed on the plate today, and why.
- **Kalendar** and **Plan:** the fasting level of every day, and the next 7 or 30 days.
- **Tajmer:** IF plans 12:12, 14:10 and 16:8, with a notification at the end.
- **Vaktija:** prayer times computed on the phone for 11 Montenegrin cities, with manual corrections.
- **Šta da jedem:** built-in recipes and, after consent, AI suggestions. Every recipe is checked against the day's
  rule and the user's allergies before it is shown.
- **Local-first:** no account needed. An optional account (email and password; Google; Apple on iPhone) syncs data
  only with a separate consent. No analytics or tracking. Not a medical app.

Status on 3 Dec 2026: 1.0.0 (no AI, email and password only) is waiting for App Store review and is in a closed test
on Google Play. 1.1.0, with AI suggestions, Google and Apple sign-in and OTA updates, is on `main`. The full
specification, in Montenegrin, is [docs/SPEC.md](docs/SPEC.md).

## Repository layout

| Path | What |
|---|---|
| `apps/mobile` | The Expo app (SDK 58, Expo Router, Reanimated, expo-sqlite). UI text is in `src/copy/sr`. |
| `packages/core` | Pure TypeScript: fasting rules, Julian and Hijri calendars, Easter, prayer times, day plan, recipe validation, notification planning. No React Native imports. |
| `packages/core/rule-packs` | The fasting rules as versioned JSON, with a source on every entry. |
| `supabase` | Postgres migrations with RLS, pgTAP tests, and Deno edge functions (`meal-suggest`, `apple-token`, `delete-account`, `health`). |
| `e2e/maestro` | End-to-end flows for the iOS Simulator. |
| `docs` | Specification, domain rules, screens, database, API, testing, decisions, legal and store texts. |

## Run it

Needs Node 22+ and pnpm. iOS builds need a Mac with Xcode; Android builds need Android Studio (works on Windows). The
local backend needs Docker, the Supabase CLI and Deno.

```
pnpm install
cp apps/mobile/.env.example apps/mobile/.env.local      # fill in; EXPO_PUBLIC_API_MOCK=1 answers API calls offline
cp supabase/.env.example supabase/.env.local
supabase start                                          # local Postgres, Auth, functions
pnpm build:edge                                         # bundles core's validation into the edge functions
supabase functions serve --env-file supabase/.env.local
pnpm ios                                                # dev build on the iOS Simulator (Mac)
pnpm android                                            # dev build on an emulator or a USB phone
```

Install native packages with `npx expo install <pkg>` inside `apps/mobile`. Reaching local Supabase from a phone,
platform differences and EAS builds: [docs/PLATFORMS.md](docs/PLATFORMS.md). Dev deep links (demo date and time,
presets): [docs/SCREENS.md](docs/SCREENS.md) §0.

## Test

```
pnpm typecheck
pnpm lint
pnpm test:core                    # Vitest, packages/core
pnpm test:app                     # Jest + React Native Testing Library, apps/mobile
supabase test db                  # pgTAP: schema, RLS, consents, cascade delete
deno test supabase/functions      # edge functions
maestro test e2e/maestro          # E2E, needs the Simulator and a dev build running
```

What each layer covers and the golden data: [docs/TESTING.md](docs/TESTING.md).

## Where the rules come from

- **Orthodox fasts:** svetosavlje.org and the church calendar. Easter is computed with the Julian method plus 13 days;
  fast periods, weekdays and feast relaxations are in `packages/core/rule-packs/orthodox.v0.1.json`.
- **Islamic dates and prayer times:** Hijri month starts from the Diyanet calendar for Montenegro
  (`islamic.v0.1.json`), prayer times computed on the phone with `adhan` using the angles stated by the Islamic
  Community in Montenegro (IZ CG), calibrated against its Podgorica vaktija.
- **Source records:** [docs/reference/sources](docs/reference/sources) holds the source pages and `notes.md`, the log
  of who checked what. The rules in full: [docs/DOMAIN.md](docs/DOMAIN.md); why things are as they are:
  [docs/DECISIONS.md](docs/DECISIONS.md).
- `packages/core` is the only place the rules are implemented. The app and the edge functions use the same code, so a
  recipe is validated by the same function on the server and again on the phone.

## For the team

- Humans: [START-OVDJE.md](START-OVDJE.md). Claude Code: [CLAUDE.md](CLAUDE.md) is loaded automatically.
- Plan and status: [docs/PLAN.md](docs/PLAN.md), [docs/PROGRESS.md](docs/PROGRESS.md),
  [docs/team](docs/team).
