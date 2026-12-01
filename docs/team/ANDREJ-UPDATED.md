# Andrej: plan za 1.–5.12.

Ti praviš mozak i server aplikacije: pravila posta i sve računanje (core), lokalnu bazu i hookove iz kojih ekrani
čitaju podatke, Supabase bazu sa zaštitom (RLS), edge funkcije i AI, notifikacije, prijavu i sinhronizaciju, brisanje
naloga i izvoz podataka. Na tebi su i spec dokument za mentore, pravne stranice i prodavnice (App Store Connect, Play
Console). Radiš na Windowsu, a sve provjeravaš na svom Android telefonu. Danilo radi ekrane i sve što traži Mac ili
iPhone. Ova sedmica ima pet radnih dana, od utorka do subote. Radite istovremeno, svako u svojim folderima, i spajate
se dva puta dnevno. Neke tvoje stvari Danilo čeka (označene ⚡): njih spajaš čim su gotove.

**Šta je novo.** Mentori su 30.11. poslali dopunu zadatka („Projekat 3: fastself.ai, definicija scope-a za tim”): AI
prijedlog jela je sada dio osnovnog toka, a katolički kalendar, dijeljeni pregled, vidžeti i biblioteka recepata sa
ljudskim pregledom rade se poslije njega. Ove sedmice radiš novi zadatak **T37 Google i Apple prijava** i svoj dio
osnovnog toka iz dopune (T28, T29, T31, T32). Danilo radi T38 (OTA ažuriranje) i svoje dijelove. Oznaka T28–T39 još
nema u `docs/PLAN.md`, pa svaki zadatak ispod nosi svoj izvor.

## Tvoja sedmica
| Dan | Ti radiš | Spajaš do | Danilo ti daje |
|---|---|---|---|
| Uto | T37 konzole: Google Cloud klijenti, SHA-1 iz Play Console, Apple ključ, provajderi na dev (9:15–11), T28 polje za sigurnosni ekran + dev preseti i test fixture (11–12:30), T37 paket + `signInGoogle` (13:30–18) | ⚡ T28 u 12:30, T37 paket (poseban PR) u 18:00 | odluke na dogovoru u 9:00, ⚡ sva tri reda odluka u jednom PR-u u 11:00, T28 zaštitu ruta i T38 konfiguraciju u 18:00, Sign in with Apple uključen na App ID-u |
| Sri | T37 Apple prijava + dugmad + testovi (9–13), T37 provjera na Androidu + isti email (14–15:30), `apple-token` + tajne na dev (15:30–16:30), T29 provajder + `meal-suggest` na dev (16:30–18) | ⚡ T37 i EAS varijable za `preview` u 13:00, ⚡ T29 u 18:00 | pregled T37 u 13:00, preview build (APK) uveče |
| Čet | T37 Google prijava na preview buildu (9–10), T37 ispravke poslije iPhone provjere (10–12), provjera Danilovog T38 na Androidu (12–13), pravni tekstovi za prijavu i AI + metapodaci (14–16), T32 specifikacija 1.1 (16–18) | T37 ispravke u 13:00, pravni tekstovi u 18:00 | ⚡ provjeru T37 na iPhoneu u 10:00, prvu OTA objavu u 11:30 |
| Pet | prod backend: provajderi, `apple-token`, `meal-suggest`, tajne (9–10:30), EAS varijable za `production` (10:30–11), T32 specifikacija 1.1 + README (11–13), upload .aab fajla u Play (14–14:30), T32 Android provjere za demo (14:30–16), T31 tabele pravila u pakete (16–18) | ⚡ javi Danilu "prod spreman" u 11:00, T32 u 13:00 | ⚡ .aab fajl u 13:00 |
| Sub | T31 tabele pravila u pakete (9–11), provjera iz Play builda, kad ga Play objavi: Google prijava, AI prijedlog, brisanje naloga (11–13), upis u PROGRESS, rezerva | do 15:00 | prvu objavu na kanal `production` |

Na dogovoru u utorak u 9:00 donosite tri odluke, jer bez njih zadaci ne mogu da počnu: Google prijava (D-04 danas
kaže „No Google login”), OTA pristup (T38) i AI provajder (D-07 je otvoren, a dopuna navodi Claude API). Sva tri reda u
`docs/DECISIONS.md` upisuje Danilo u jednom PR-u u 11:00, da se dva PR-a ne sudare na istom mjestu i sa istim brojem.
Ti mu na dogovoru daješ tekst za prijavu i za AI provajdera.

## Poslije ove sedmice (čeka odgovore)
| Zadatak | Ti radiš | Čeka na | Danilo radi |
|---|---|---|---|
| T31 poređenje sa zvaničnim kalendarom | poređenje za 2026. i 2027, ispravke paketa pravila | mentora: koji kalendar i ko je recenzent | — |
| T30 biblioteka recepata | podatke o pregledu, `recipesFor`, `meal-suggest` vezan za biblioteku | recenzenta; nove recepte | oznaku pregleda na ekranu |
| T33 katolički kalendar | jezgro, paket pravila, bazu | mentora: pravila i izvor | karticu u Praksama i tekstove |
| T34 vidžet | funkciju u jezgru koja daje dane unaprijed | Danilov izbor biblioteke (D-27 kaže „later”) | vidžet za iOS i Android |
| T35 dijeljeni pregled | šemu, RLS, pristanak | dogovor o obliku dijeljenja | ekran |
| T36 jezik | tekstove jezgra i recepte na engleskom | mentora: treba li engleski | prevod i red u Profilu |

## Zajednički ritam
- **09:00** dogovor 10 min: šta je spojeno, šta danas, šta blokira.
- **13:00 i 18:00** spajanje: pregledate PR-ove jedan drugom (5–10 min), merge, `git pull`. Ti pokreneš aplikaciju
  na Androidu (`pnpm android`) i provjeriš Danilove ekrane po listi iz `docs/PLATFORMS.md` §8. Danilo provjeri tvoje
  ekrane na iPhoneu. Greške upisujete u `docs/QA-LOG.md`.
- Poslije merge-a: `/clear` i novi zadatak u novoj grani.
- Ti ažuriraš samo A blok u `docs/PROGRESS.md`.

## Pravila da se ne sudarate
- Diraš samo svoje putanje (lista ispod). Ako ti treba izmjena kod Danila, Claude će napisati "ZAHTJEV ZA D: ...":
  pošalji mu to, ne mijenjaj sam.
- Izuzetak samo za T37: zadatak je cijeli tvoj, pa za njega smiješ da mijenjaš i četiri Danilova fajla sa liste putanja.
  Danilo pregleda taj PR. Poslije T37 ti fajlovi su opet samo njegovi.
- Pakete dodaješ samo za svoj dio i u posebnom malom PR-u. Ako `pnpm-lock.yaml` ima konflikt: uzmi verziju iz `main`,
  `pnpm install`, commit.
- Produkciju (prod Supabase, secrets, `eas submit`, upload u Play) pokrećeš ti ručno, nikad Claude.

---

# For Claude Code (A sessions)

You are working with **Andrej (A)** on **Windows with an Android phone**. He runs `pnpm android` (phone over USB or an
emulator), never the iOS Simulator. Danilo (D) works in parallel on a Mac with an iPhone. Follow CLAUDE.md. This section
lists what A owns, what he must provide to D (exact signatures, D builds against them), what he consumes, and the
prompt for each task. The human pastes one prompt per session.

Windows notes: commands run in Git Bash; paths in code are POSIX; keep the repo at `C:\fastself`. Docker Desktop
must be running before `supabase start`. Local Supabase from the phone needs `adb reverse tcp:54321 tcp:54321`
(PLATFORMS.md §3).

## A owns (edit only these)
- `packages/core/**`, `supabase/**` (migrations, tests, functions, seed, config), `supabase/functions/_shared/core.js`
- `apps/mobile/src/lib/**` (api, api.mock, supabase, auth, export, location, clock, dev), `src/db/**`, `src/store/**`,
  `src/hooks/**`, `src/sync/**`, `src/notifications/**`, `src/test/**`
- UI: `src/app/(tabs)/plan.tsx`, `src/app/(sheets)/{prijava-greske,brisanje,kupovina}.tsx`, `src/features/plan/**`,
  `src/features/report/**`, `src/features/brisanje/**`, `src/features/dev/sections/notifications.tsx`
- `apps/mobile/src/copy/sr/{plan,report,brisanje,notif}.ts`
- `docs/SPEC.md`, `docs/legal/**`, `docs/store/metadata.md`, `docs/reference/sources/**`, A block of `docs/PROGRESS.md`
- `README.md` (new: the scope update's DoD names it, and it was in nobody's list)
- `.github/workflows/keepalive.yml`, `.claude/prod-project-ref.txt`
- **T37 only, D reviews the PR:** `apps/mobile/src/features/onboarding/AccountFlow.tsx` (the sign-in buttons),
  `apps/mobile/src/copy/sr/nalog.ts` (new keys), `apps/mobile/app.config.ts` and
  `apps/mobile/plugins/with-no-unused-entitlements.js` (the sign-in entries)

## A provides to D this week (exact signatures; D codes against these)
| What | Signature | File | Merge by |
|---|---|---|---|
| safety (T28) | `settings.safetyAcceptedAt: number \| null` (epoch ms, local only, never synced); `acceptSafety(): void`; every dev preset and `fixtureSettings` set it together with `onboarded` | `src/store/settings.ts`, `src/hooks/index.ts`, `src/lib/dev.ts`, `src/test/utils.tsx` | ⚡ Tue 12:30 |
| auth, Google (T37) | `signInGoogle(): Promise<AuthResult>` (iOS and Android); `useSession().provider` gains `'google'`. A also adds the buttons | `src/lib/auth.ts` | ⚡ Wed 13:00 |
| EAS variables (T37) | the Google client ids as `EXPO_PUBLIC_` variables, for `preview` and for `production` | EAS project | ⚡ Wed 13:00 (`preview`), ⚡ Fri 11:00 (`production`) |
| AI on dev (T29) | `meal-suggest` deployed on dev with the confirmed provider; `suggestMeals` unchanged (API.md §8); the provider's name for the consent text | `supabase/functions/meal-suggest` | ⚡ Wed 18:00 |
| prod backend | both sign-in providers, `apple-token` and `meal-suggest` on prod; "prod spreman" | prod project | ⚡ Fri 11:00 |
The signatures delivered in the week of 23 Nov stay as they are (`docs/team/ANDREJ.md`, "A provides to D"). Never rename
them. If D asks for a change ("ZAHTJEV ZA A"), add it without breaking the old signature.

## A consumes from D this week
- Tue 9:00: the three decisions (Google sign-in, OTA approach, AI provider), and Sign in with Apple switched on for the
  App ID if the Apple Developer account is his.
- ⚡ Tue 11:00: his one PR with all three rows in `docs/DECISIONS.md`. You give him the text of the sign-in row and
  of the AI provider row; you do not open a decisions PR of your own.
- Tue 18:00: his T28 guard (`AccountFlow.tsx`) and his T38 config (`app.config.ts`), both merged before you open
  those two files on Wednesday morning.
- Wed 13:00: his review of the T37 PR, which touches four of his files. Wed evening: the preview build (APK) with T37.
- ⚡ Thu 10:00: his check of Apple and Google sign-in on the iPhone. Sign in with Apple cannot be tested on Android.
- Thu 11:30: the first OTA update on the `preview` channel, which you check on the Android preview build.
- ⚡ Fri 13:00: the Android store build (.aab) with `expo-updates`, T37 and T29. T37 adds a native library and an
  entitlement, so it cannot ship as an OTA update; it rides in that build. You upload it to the Play closed test.
- If something you need from D is missing, write "ZAHTJEV ZA D: ..." and build a local component inside your own
  feature folder for now.

## Tasks and prompts (paste one per session, after `/clear`, on a new branch `t/<id>-<name>`)

### T37 Google and Apple sign-in (Tue 9:15, supabase-backend then ui-builder, Sonnet, plan mode) ⚡ merge Wed at 13:00
New this week, and yours alone: backend, client call and the buttons. Android gets Google next to email and password.
iOS gets Apple and Google next to email and password. Apple stays iOS only (CLAUDE.md hard rule 12, PLATFORMS.md §4).

Prerequisites and blockers (you in the browser, Tue 9:15–11, not Claude):
- **Decision first.** D-04 is fixed and says "No Google login". D adds the new row together with the other two
  decision rows in one PR on Tue 11:00; give him your text at 9:00. No T37 code before that PR is merged. The Google
  library is a dependency outside the fixed stack, so the row names it.
- **Google Cloud:** one project, the OAuth consent screen (app name, support email, policy URL), and these OAuth
  client IDs: Web; iOS with bundle id `ai.fastself.app`; Android with package `ai.fastself.app`, one per signing
  certificate (SHA-1).
- **SHA-1 fingerprints:** Play Console → Release → Setup → App integrity gives the "App signing key certificate"
  (store builds) and the "Upload key certificate" (APK builds). The local debug keystore of `pnpm android` is a third.
  A build signed with a certificate that has no Android client ID fails to sign in.
- **Apple Developer:** the capability "Sign in with Apple" on App ID `ai.fastself.app`, and a Sign in with Apple key
  (.p8) with its Key ID and Team ID for the token revoke. The .p8 never goes into git.
- **Supabase, dev first:** Auth → Providers → Google: all the client IDs in "Client IDs". Apple: `ai.fastself.app` in
  "Client IDs" (native only, so there is no client secret to renew every 6 months).
- **App Store guideline 4.8:** an app that offers Google sign-in must also offer an equivalent option that protects
  privacy, and Sign in with Apple is that option. On iOS the two buttons ship together or not at all. Re-read the
  guideline text before submitting.
- **Builds:** `apps/mobile/plugins/with-no-unused-entitlements.js` removes the Sign in with Apple entitlement today,
  and iOS 1.0.0 (1) is Waiting for Review. Do not touch that build. T37 needs a new native build with a higher
  `version`, the same one that carries T38.
- **Phones:** Apple sign-in can only be checked on D's iPhone.

```
Task T37: Google and Apple sign-in. Owner A. Plan only first. docs/API.md §3, docs/PLATFORMS.md §4, CLAUDE.md rule 12.
Use the supabase-backend subagent for 1 to 3, then the ui-builder subagent for 4.
Only edit: supabase/**, apps/mobile/src/lib/auth.ts and its tests, and for this task the four D files listed in
docs/team/ANDREJ-UPDATED.md "A owns". Check the library's and Supabase's current docs before writing; do not use memory.
1. Dependency, own small PR: npx expo install @react-native-google-signin/google-signin in apps/mobile. Client IDs come
   from EXPO_PUBLIC_ variables; add their names to .env.example and tell me the eas env:create lines for preview and
   production.
2. src/lib/auth.ts: signInGoogle(): Promise<AuthResult> (native sign-in, then supabase.auth.signInWithIdToken with
   provider 'google' and the id token). A cancelled dialog is not an error toast. AuthProvider gains 'google'.
   signInApple stays as it is (email scope only).
3. supabase/config.jsonc: both providers on for local, values from env. apple-token and delete-account unchanged;
   list what I must set as function secrets.
4. App config: ios.usesAppleSignIn true, stop deleting com.apple.developer.applesignin in the entitlements plugin (keep
   removing aps-environment), the Google plugin entry with its iOS URL scheme. AccountFlow.tsx: a Google button on both
   platforms; the Apple button only when Platform.OS === 'ios' and AppleAuthentication.isAvailableAsync(); both lead to
   the same sync-consent step as email. New texts in src/copy/sr/nalog.ts.
Mock the Google library inside the auth test file, not in apps/mobile/jest.setup.js (D mocks expo-updates this week).
Done when: jest covers signInGoogle (success, cancelled, no token, offline) and shows no Apple button on Android;
Google sign-in works on my Android phone against dev; /verify green.
```
The sessions: steps 1 to 3 on Tue 13:30, step 4 on Wed 9:00. Step 4 waits for D's two Tue 18:00 merges: T28 changes
`AccountFlow.tsx` and T38 changes `app.config.ts`, the two files step 4 edits. Pull before you start it.

After the merge, by hand:
- Wed 14:00, Android phone: sign in with Google, sync consent, sign out, sign in again, delete the account.
- Same email twice: sign in with Google using the email of an existing email and password account. Supabase links
  identities with the same email, and our projects have email confirmation off. Write the result in PROGRESS.md and
  decide with D whether confirmation must be turned on before release.
- Wed 15:30: deploy `apple-token` to dev, set `APPLE_TEAM_ID`, `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY`, `APPLE_CLIENT_ID`.
- Thu 9:00: Google sign-in on D's preview build (it is signed with the upload key). Thu 10:00: fix what D found on the
  iPhone (Apple, also with "Hide My Email", and Google, then account deletion). The Apple token revoke has never run
  with a real key.

### T28 Safety gate, A part (Tue 11:00, main, Sonnet) ⚡ merge at 12:30
```
Task T28 (A part). Owner A. Source: US-FS-01 of the Nov 2026 scope update: without passing the safety screen there is
no further use of the app; the update's UserPrefs has safety_accepted_at.
Only edit apps/mobile/src/db/**, src/store/**, src/hooks/**, src/lib/dev.ts, src/test/** and their tests. Add kv key
safety_accepted_at (epoch ms), expose it as settings.safetyAcceptedAt (number | null) and acceptSafety() (dev-clock
aware). Local only, never synced. No backfill: an install without the key sees the safety step once. The export
includes it and "Obriši podatke sa telefona" clears it.
The dev presets in src/lib/dev.ts and fixtureSettings/withProviders in src/test/utils.tsx set safetyAcceptedAt
wherever they set onboarded. Without that, D's guard sends the nine Maestro flows that start from fastself://dev and
every screen test that uses withProviders to the safety step.
Done when: jest repo, dev and utils tests green, a preset opened with fastself://dev lands on its tab, the value
survives an app restart on my Android phone, /verify green.
```
D starts the guard and the account step at 14:00 against these two names.

### T29 AI back on, A part (Wed 16:30, supabase-backend, Sonnet) ⚡ on dev at 18:00
Blocker: the provider. D-07 is still open in DECISIONS.md, the code default is Cloudflare and SPEC.md names Cloudflare,
while the update names the Claude API. Decide it with D on Tuesday at 9:00. An Anthropic key with a spending limit
must exist before Wednesday.
```
Task T29 (A part). Use the supabase-backend subagent. Owner A. Source: US-FS-06 and the DoD line "AI vrati usklađen
obrok za izabrani dan posta"; the update's integrations name the Claude API, only through the backend proxy.
docs/API.md §1 and §5. Only edit supabase/functions/**, apps/mobile/src/lib/{api,api.mock}.ts. Make anthropic the
provider used when AI_PROVIDER is not set, keep cloudflare behind the same interface.
Done when: deno tests green; on dev, a "voda" day returns recipes with no oil and a forbidden ingredient is rejected
with a reason; /verify green.
```
Then by hand: `pnpm build:edge`, deploy `meal-suggest` to dev with `AI_PROVIDER` and the key as secrets, and tell D the
provider's name for the consent text. D builds the screen (his T29) against the mock until 18:00.

### Legal and store texts for T37 and T29 (Thu 14:00, main, Sonnet)
```
Owner A. Only edit docs/legal/** and docs/store/metadata.md. Sign-in: say which sign-in services exist (email and
password, Google, Apple on iPhone) and that we receive only the email. AI: remove "Ova verzija nema AI funkcija" and
"This version has no AI features", name the provider, say what is sent (API.md §1) and what never is.
Update the review notes and the description in metadata.md. No placeholders.
```
Then republish `fastself-site`, and check the App Privacy answers and the Play Data safety form against the new texts.

### T32 Spec 1.1 and README, A part (Thu 16:00 and Fri 11:00, main, Sonnet), merge Fri at 13:00
```
Task T32 (A part). Owner A. Source: the update asks the team to refine screens, data model and API in the Software
Specification; its DoD lists "spec, README, repo".
Only edit docs/SPEC.md and README.md. SPEC: version 1.1; US-FS-01 to 11 mapped to our requirements with the state on
that day; the update's checklist, demo and open questions; what v1.0 shipped (no AI, email and password).
Montenegrin, max 12 pages. README: what the app does, repository layout, how to run and test, where the rules come from.
```
Export: `pandoc docs/SPEC.md -o SPEC.docx`. Fri 14:30, on the Android phone, for the demo and for US-FS-05 ("zakazane
lokalne notifikacije prežive restart"): the IF end notification at the goal, reminders after an app restart and after
a phone reboot. Write the results into the device matrix in `docs/QA-LOG.md` and merge that on Friday: D fills the
iPhone column of the same rows on Saturday, and each row is one line.

### Prod backend (Fri 9:00, you in your terminal, not Claude) ⚡ "prod spreman" at 11:00
`supabase link --project-ref <prod-ref>`, `pnpm build:edge`, `supabase functions deploy apple-token meal-suggest`,
`supabase secrets set ...` (the four `APPLE_*` values, `AI_PROVIDER` and the key). In the dashboard: the Google and
Apple providers with the same client IDs as on dev. Then `eas env:create --environment production` for the Google
client ids, `curl .../functions/v1/health`, and tell D "prod spreman": he starts the store build at 11:00. At 14:00
you upload his .aab to the Play closed test.

### T31 Rule tables as data (Fri 16:00 and Sat 9:00, rules-engine, Sonnet)
This week only step 3, which nothing blocks. Steps 1 and 2 start when the mentor names the official calendar and the
reviewer; put the calendar pages into `docs/reference/sources/` first.
```
Task T31. Use the rules-engine subagent. Owner A. Source: DoD "tačna pravoslavna pravila i datumi Vaskrsa za tekuću i
sljedeću godinu, provjereni protiv zvaničnog kalendara"; requirement "rule tabele kao podaci, ne hard-coded logika".
Only edit packages/core/** and docs/reference/sources/**.
1. Read docs/reference/sources/notes.md and the calendar files there. Compare them with
   pnpm --filter @fastself/core run print-days 2026-01-01 2027-12-31. List every difference. Do not change code.
2. After I decide each difference: fix orthodox.v0.1.json, bump the pack version, one golden row per fix. Name Easter
   Sunday in the pack, so the day card says "Vaskrs" (demo step 2).
3. Move the table "level → forbidden categories" and the voluntary Islamic day rules from code into the rule packs,
   with a source per entry. Behaviour does not change: every golden test stays green.
Done when: notes.md has one signed row per check, core tests green, pnpm build:edge, /verify green.
```
Step 3 changes `core.js`, so `meal-suggest` is deployed again after it is merged.

### Sat: checks from the Play build
When Play publishes the new closed-test build: Google sign-in, an AI suggestion on a fast day, account deletion, and
D's first update on the `production` channel. Write the results into the A block of `docs/PROGRESS.md`.

---

## After this week (no dates yet)

### T30 Recipe library with review (rules-engine then supabase-backend, Sonnet, plan mode)
Blocker: the reviewer (open in the update). The library has 18 recipes; more have to be written and reviewed by people.
```
Task T30. Owner A. Plan only first. Source: US-FS-11: suggestions rest on a recipe library reviewed by a person; a
suggestion is tied to a library item and is not a free invention. The update's Recipe has reviewed_by, reviewed_at.
Use the rules-engine subagent for packages/core/src/meals/**, then the supabase-backend subagent for
supabase/functions/meal-suggest/** (pnpm build:edge after core).
1. RecipeSchema gains reviewedBy and reviewedAt; a core test fails for a recipe without them.
2. recipesFor(plan, settings, meal): the library recipes that pass validateRecipe for that day.
3. meal-suggest: the model chooses among the passing library recipes and gives a reason; an id outside the library is
   dropped. The response stays compatible with suggestMeals (docs/API.md §8); propose how the reason is returned.
Done when: core and deno tests green, including "an invented recipe is never returned"; /verify green.
```

### T33 Catholic calendar, A part (rules-engine, Sonnet, plan mode)
Blocker: the mentor names the rule set and the source (open in the update), and the reviewer.
```
Task T33 (A part). Use the rules-engine subagent. Plan only first. Owner A. Source: US-FS-08: a Catholic fasting
calendar as an additional tradition; guidance plus manual correction; rules in tables, not hard-coded.
Only edit packages/core/**, apps/mobile/src/db/**, src/store/**, src/hooks/**, supabase/migrations/**, supabase/tests/**.
Tests first: golden Western Easter dates and the days the source defines. Rule pack catholic.v0.1.json with a source
per entry. practices.catholic in Settings; dayPlan merges it by the existing rule. 'catholic' joins the practice CHECK
in SQLite (user_version 2) and in Postgres (new migration, pgTAP).
Done when: core, jest and pgTAP green, pnpm build:edge, the practice survives a restart and syncs on my Android
phone, /verify green.
```

### T34 Widget days, A part (rules-engine, Sonnet)
A widget cannot run core, so the app stores days ahead for it. You write the tested core function; D owns the widget
and decides its library and the signature in his T34 plan (D-27 still lists widgets as "later").

### T35 Shared view, A part (supabase-backend, Sonnet, plan mode)
Blocker: the form is not agreed. The update leaves the API open ("tačan oblik: otvoreno").
```
Task T35 (A part). Use the supabase-backend subagent. Plan only first. Owner A. Source: US-FS-09: a shared family or
common view; sharing is explicit; another person's regime never goes to analytics.
Only edit supabase/**, apps/mobile/src/lib/**, src/sync/**, src/db/**. Plan the smallest backend for the form we
agreed (I write it at the top): tables, RLS with negative tests, a separate consent for sharing, what leaves the phone.
```
The privacy policy and the store answers change with it (`docs/legal/**`, `docs/store/metadata.md`).

### T36 Language, A part (only if the mentor asks for English)
The update lists "jezik" under settings and leaves the demo language open. If English is asked for: core texts (rule
names in the packs, reasons, month names) and the recipes get a second locale; D translates the screens.
