# Danilo: plan za 1.–5.12.

Ti praviš sve što korisnik vidi i dodiruje: dizajn sistem, navigaciju, onboarding, Danas, Kalendar, Tajmer, Profil,
Šta da jedem i prijavu. Ti si jedini sa Macom i iPhoneom, pa su tvoji i Simulator, Maestro E2E, konfiguracija
aplikacije i buildovi. Andrej pravi mozak i server aplikacije (pravila posta, lokalna baza, Supabase, AI, prijava,
sync), i sve provjerava na Androidu. Ova sedmica ima pet radnih dana, od utorka do subote. Radite istovremeno, svako u
svojim folderima, i spajate se dva puta dnevno. Kad ti treba nešto od Andreja, a on to još nije spojio, radiš sa mockom
(lažnim podacima istog oblika) i ne čekaš. Neke tvoje stvari Andrej čeka (označene ⚡): njih spajaš čim su gotove.

**Šta je novo.** Mentori su 30.11. poslali dopunu zadatka („Projekat 3: fastself.ai, definicija scope-a za tim”): AI
prijedlog jela je sada dio osnovnog toka, a katolički kalendar, dijeljeni pregled, vidžeti i biblioteka recepata sa
ljudskim pregledom rade se poslije njega. Ove sedmice radiš novi zadatak **T38 OTA ažuriranje** (tražio ga je mentor)
i svoj dio osnovnog toka iz dopune (T28, T29, T39, T32). Andrej radi T37 (Google i Apple prijava) i svoje dijelove.
Oznaka T28–T39 još nema u `docs/PLAN.md`, pa svaki zadatak ispod nosi svoj izvor.

## Tvoja sedmica
| Dan | Ti radiš | Spajaš do | Andrej ti daje |
|---|---|---|---|
| Uto | T38 izbor OTA pristupa + odluka (9–11), sva tri reda odluka u jednom PR-u (11:00), T38 `expo-updates` + `runtimeVersion` sa pravilom, `updates.url`, kanali u `eas.json` (11–13), T28 zaštita ruta + korak naloga (14–16), T39 detalj dana u Kalendaru (16–18) | ⚡ odluke (jedan PR) u 11:00, T38 paket (poseban PR) u 13:00, ⚡ T38 konfiguracija + T28 u 18:00, T39 u 18:00 | tekst dva reda odluka u 9:00, potvrdu OTA odluke u 11:00, ⚡ T28 polje, dev presete i test fixture u 12:30, pravo objave na EAS projektu |
| Sri | T38 oznaka ažuriranja u Profilu (9–10:30), T29 ekran „Šta da jedem” sa mockom (10:30–13), T38 preview buildovi sa T37: Android APK i iPhone (14–15), T29 pristanak + red u Profilu + ulaz sa ekrana Danas (15–18) | T38 oznaka u Profilu u 13:00, ⚡ preview build (APK) Andreju uveče, T29 u 18:00 | ⚡ T37 (tvoja četiri fajla) i EAS varijable za `preview` u 13:00, ⚡ T29 `meal-suggest` na dev u 18:00 |
| Čet | provjera Andrejevog T37 na iPhoneu: Apple i Google prijava (9–10), T38 prva objava na kanal `preview` (10–11:30), T38 proba vraćanja (11:30–13), T29 sa pravom funkcijom na dev + testovi (14–16), T38 `docs/OTA.md` (16–18) | ⚡ javi Andreju rezultat provjere u 10:00, T29 + `docs/OTA.md` u 18:00 | provjeru ažuriranja i vraćanja na Androidu u 12:00, T37 ispravke u 13:00, pravne tekstove za AI u 18:00 |
| Pet | T38 nova `version` + provjera da su T37, T38 i T29 spojeni (9–11), T38 store build za Android (11–13), T32 Maestro tok za demo (14–17) | ⚡ .aab fajl Andreju u 13:00, T32 u 18:00 | ⚡ "prod spreman" i EAS varijable za `production` u 11:00, upload u Play u 14:00 |
| Sub | T38 prva objava na kanal `production` i provjera na Play buildu, kad ga Play objavi (9–11), T32 provjere na iPhoneu za demo (11–13), dopuna `docs/OTA.md`, rezerva | do 15:00 | provjeru Play builda na Androidu |

⚡ = spoji odmah, ne čekaj termin, jer Andrej čeka na to.

Na dogovoru u utorak u 9:00 donosite tri odluke, jer bez njih zadaci ne mogu da počnu: Google prijava (D-04 danas
kaže „No Google login”), OTA pristup (T38) i AI provajder (D-07 je otvoren, a dopuna navodi Claude API). Sva tri reda u
`docs/DECISIONS.md` upisuješ ti u jednom PR-u u 11:00, da se dva PR-a ne sudare na istom mjestu i sa istim brojem.
Andrej ti na dogovoru daje tekst za prijavu i za AI provajdera.

## Poslije ove sedmice (čeka odgovore)
| Zadatak | Ti radiš | Čeka na | Andrej radi |
|---|---|---|---|
| T38 iOS build sa `expo-updates` | novi iOS build i prvu objavu za iPhone | odobrenje verzije 1.0.0 (čeka pregled od 28.11.) | — |
| T30 biblioteka recepata | oznaku pregleda uz recept | Andreja: T30; recenzenta | jezgro i funkciju |
| T33 katolički kalendar | karticu u Praksama i tekstove | Andreja: jezgro; mentora: izvor pravila | jezgro, paket pravila, bazu |
| T34 vidžet | izbor biblioteke, vidžet za iOS i Android | odluku (D-27 kaže „later”); Andreja: dane unaprijed | funkciju u jezgru |
| T35 dijeljeni pregled | ekran | dogovor o obliku dijeljenja; Andreja: backend | šemu, RLS, pristanak |
| T36 jezik | prevod tekstova, red „Jezik” u Profilu | mentora: treba li engleski | tekstove jezgra |

## Zajednički ritam
- **09:00** dogovor 10 min: šta je spojeno, šta danas, šta blokira.
- **13:00 i 18:00** spajanje: oba otvorite PR-ove, pregledate jedan drugom (5–10 min), merge, `git pull`. Zatim ti
  pokreneš aplikaciju na iPhoneu i otvoriš Andrejeve ekrane (Plan, sheetove), a on tvoje na Androidu. Greške upišite u
  `docs/QA-LOG.md`.
- Poslije merge-a: `/clear` i novi zadatak u novoj grani.
- Ti ažuriraš samo svoj blok u `docs/PROGRESS.md` (D blok) i "Now" u 18:00.

## Pravila da se ne sudarate
- Diraš samo svoje putanje (lista ispod). Ako ti treba izmjena kod Andreja, Claude će napisati "ZAHTJEV ZA A: ...":
  pošalji mu to, ne mijenjaj sam.
- Izuzetak samo za T37: zadatak je cijeli Andrejev, pa on za njega mijenja četiri tvoja fajla (lista putanja). Ti
  pregledaš taj PR i provjeriš prijavu na iPhoneu.
- Pakete dodaješ samo za svoj dio i u posebnom malom PR-u. Ako `pnpm-lock.yaml` ima konflikt: uzmi verziju iz `main`,
  `pnpm install`, commit.
- Mali PR-ovi (jedan zadatak). PR bez zelenog CI-ja se ne spaja.
- Objavu ažuriranja (`eas update`), posebno na kanal `production`, pokrećeš ti ručno u terminalu, nikad Claude.

---

# Za Claude Code (D sessions)

You are working with **Danilo (D)** on a **Mac with an iPhone**. He runs the iOS Simulator and the iPhone; Andrej (A)
works in parallel on Windows with an Android phone. Follow CLAUDE.md. This section lists what D owns, what he provides
to A, what he consumes from A, and the prompt for each of his tasks. The human pastes one prompt per session.

## D owns (edit only these)
- `apps/mobile/app.config.ts`, `apps/mobile/eas.json`, `apps/mobile/assets/**`, `scripts/icons.mjs`
- `apps/mobile/plugins/**` (config plugins; T38 and T34 add to them)
- `apps/mobile/src/app/**` **except** `(tabs)/plan.tsx`, `(sheets)/prijava-greske.tsx`, `(sheets)/brisanje.tsx`,
  `(sheets)/kupovina.tsx` (A owns those)
- `apps/mobile/src/components/**`, `src/theme/**`, `src/features/**` except `src/features/plan/**`,
  `src/features/report/**`, `src/features/brisanje/**`, `src/features/dev/sections/notifications.tsx`
- `apps/mobile/src/copy/sr/{index,common,onboarding,nalog,danas,kalendar,tajmer,profil,asistent}.ts`
- `apps/mobile/src/config.ts` (A sends the legal URLs), `e2e/**`, `store/screenshots/**`, D block of `docs/PROGRESS.md`
- `docs/OTA.md` (new, T38); the widget target and its config plugin (T34, path set in the plan)
- **T37 only:** A edits the sign-in entries in `app.config.ts` and `plugins/with-no-unused-entitlements.js`, the
  sign-in buttons in `src/features/onboarding/AccountFlow.tsx` and new keys in `src/copy/sr/nalog.ts`. You review
  that PR; afterwards the files are yours alone again.

## D provides to A this week (keep these names stable; A builds on them)
| What | Where | By |
|---|---|---|
| All three decision rows in one PR: Google sign-in and AI provider (A's text), OTA approach (T38) | `docs/DECISIONS.md` (both agree) | ⚡ Tue 11:00 |
| T38 config: `updates.url`, `runtimeVersion`, channels. A edits `app.config.ts` on Wed morning, so it must be in by then | `apps/mobile/app.config.ts`, `apps/mobile/eas.json` | ⚡ Tue 18:00 |
| Route guard on `settings.safetyAcceptedAt`; the account step no longer skips sigurnost (T28). A edits `AccountFlow.tsx` on Wed morning | `src/app/**`, `src/features/onboarding/**` | ⚡ Tue 18:00 |
| T37: review of A's PR in your four files | PR | Wed 13:00 |
| Preview builds with T37 and `expo-updates`: Android APK for A, iPhone for you | EAS | ⚡ Wed evening |
| T37 on the iPhone: Apple (also "Hide My Email") and Google sign-in, account deletion | iPhone | ⚡ Thu 10:00 |
| First update on the `preview` channel, then the rollback drill (T38) | EAS | Thu 11:30 |
| Asistent screen, consent sheet, Profil switch (T29) | `src/app/asistent.tsx`, `src/features/asistent/**` | Thu 18:00 |
| OTA (T38): the publish and rollback steps and the runtime version rule, written down | `docs/OTA.md` | Thu 18:00 |
| The Android store build with `expo-updates`, T37 and T29 (.aab for the Play closed test) | EAS | ⚡ Fri 13:00 |
The names delivered in the week of 23 Nov stay as they are (`docs/team/DANILO.md`, "D provides to A").

## D consumes from A this week (use the mock or fixtures until it is merged)
| What | Signature | Merged by | Until then |
|---|---|---|---|
| safety (T28) | `settings.safetyAcceptedAt: number \| null`, `acceptSafety(): void`; A's dev presets and `fixtureSettings` set it together with `onboarded` | ⚡ Tue 12:30 | T28 starts at 14:00 |
| auth, Google (T37) | `signInGoogle(): Promise<AuthResult>`; `useSession().provider` gains `'google'`. A also adds the buttons, so there is nothing for you to code | ⚡ Wed 13:00 | review only |
| EAS variables (T37) | the Google client ids as `EXPO_PUBLIC_` variables | ⚡ Wed 13:00 (`preview`), ⚡ Fri 11:00 (`production`) | no preview build before they exist |
| AI (T29) | `suggestMeals` (API.md §8, unchanged), `setConsents` from `@/sync/consents`, the provider's name for the consent text | ⚡ Wed 18:00 on dev | `src/lib/api.mock.ts` |
| legal texts (T29, T37) | the policy names the AI provider and the sign-in services; `fastself-site` republished | Thu 18:00 | — |
| prod backend | both sign-in providers, `apple-token` and `meal-suggest` on prod; "prod spreman" | ⚡ Fri 11:00 | no store build before it |
The signatures from the week of 23 Nov stay as they are (`docs/team/DANILO.md`, "D consumes from A"). If a signature is
missing or wrong when you need it, write "ZAHTJEV ZA A: ..." and continue with a local adapter in your own feature
folder; never edit A's files.

## Tasks and prompts (paste one per session, after `/clear`, on a new branch `t/<id>-<name>`)

### T38 OTA updates (Tue 9:00, main, Sonnet, plan mode)
New this week, asked for by the mentor, and yours alone: push fixes to installed apps without a new store build. An
update can change JavaScript and assets only. A library with native code, a permission, a config plugin or an SDK
upgrade still needs a normal store release.

Prerequisites and blockers (you, not Claude):
- **Decision first.** Neither the stack nor the docs name an OTA mechanism: `package.json` has no `expo-updates`,
  `eas.json` has no channels, the app config has no `runtimeVersion`. D-23 says "EAS Build only for TestFlight and App
  Store" and D-27 lists only "remote rule-pack updates", as later. Choosing the approach is step 1, and it ends with a
  new row in `docs/DECISIONS.md` agreed with A by 11:00 (a dependency outside the fixed stack). You put that row and
  A's two rows (Google sign-in, AI provider) into one PR, so two PRs do not append at the same place with the same id.
- **Access:** publish rights on the EAS project `@pliskin1s-team/fastselfai`, and the update limits of the EAS plan
  (expo.dev/pricing).
- **EAS variables:** `eas env:list --environment preview` and `--environment production` must show both
  `EXPO_PUBLIC_SUPABASE_*` values. `eas update` needs `--environment` since SDK 55.
- **A native build comes first.** `expo-updates` is native, so no installed app receives updates until it has a store
  build that contains it. Android: a new .aab for the Play closed test on Friday (the Play Console account is A's, he
  uploads it). iOS: 1.0.0 (1) is Waiting for Review since 28 Nov. Do not replace that build; OTA starts on iOS with
  the next version.
- **T37 and T29 ride in the same build.** A's Google and Apple sign-in adds a native library and the Apple
  entitlement, so it cannot go OTA. Agree the new `version` with A (PLATFORMS.md §6 keeps it at 1.0.0 until review
  passes).
- **Store rules:** an update may not change what the app is for, and a visible change of behaviour can need review.
  Read both stores' rules in step 1.
- **Backend order:** an update that needs a new function or migration goes out after A has deployed it.

```
Task T38: OTA updates. Owner D. Plan only first. docs/PLATFORMS.md §6–§7, docs/DECISIONS.md D-23 and D-27.
Use the Expo plugin and the Expo SDK 58 docs for every command and config key; do not use memory.
Only edit: apps/mobile/app.config.ts, apps/mobile/eas.json, apps/mobile/package.json (the dependency, own small PR),
src/features/profil/**, src/copy/sr/profil.ts, docs/OTA.md (new).
1. Choose the approach and write it down. Compare EAS Update (expo-updates on our EAS project), a self-hosted
   expo-updates server, and Google Play in-app updates (it only asks the user to install a new store build, so it is
   not OTA). Give me the DECISIONS row; I agree it with A before step 2.
2. Setup, if EAS Update is chosen: npx expo install expo-updates, then eas update:configure. The app config must end
   up with updates.url and runtimeVersion, and eas.json with "channel": "preview" on the preview profile and
   "channel": "production" on production. Our config is app.config.ts: add the keys by hand if the command cannot.
3. Runtime version: propose the policy (the docs recommend "appVersion" and call "fingerprint" experimental) and the
   rule that goes with it: every native change raises `version` before the build, so an update never reaches a build
   it was not made for.
4. Profil footer: next to the app version and the rule pack version, show the running update (a short id, or that the
   bundle is the built-in one when Updates.isEmbeddedLaunch), so a tester can say what he runs. Jest test with
   expo-updates mocked inside that test file, not in apps/mobile/jest.setup.js (A mocks the Google library this week).
5. docs/OTA.md: how to publish to preview and to production, how to check on a phone, how to roll back, what may
   never go OTA. Do not run eas update yourself; give me the commands.
Done when: /verify green and I have done the drill below on both phones.
```
The sessions: steps 1 to 3 on Tue 9:00–13:00, step 4 on Wed 9:00, step 5 on Thu 16:00. Merge the config
(`app.config.ts`, `eas.json`) on Tue 18:00 and do not reopen `app.config.ts` until Friday's `version`: A edits it on
Wednesday morning for T37. By hand:
- **Wed 14:00, testing channel builds:** `eas build -p android --profile preview` (APK, A installs it) and a preview
  build on your iPhone, both after A's T37 is merged at 13:00.
- **Thu 10:00, first update:** `eas update --channel preview --environment preview --message "..."`. Force-close and
  reopen the app up to twice; the Profil footer shows the new id. A checks the same on Android at 12:00.
- **Thu 11:30, rollback:** `eas update:rollback`, once back to the previous update and once back to the built-in
  bundle. Check the footer after each. Write the steps and the time it took into `docs/OTA.md`.
- **Fri 11:00, store build:** raise `version`, then `eas build -p android --profile production`, after A says "prod
  spreman". Give him the .aab by 13:00. The iOS build follows when 1.0.0 is approved; the free EAS plan has 15 iOS
  builds a month (D-23).
- **Sat, production channel:** when Play publishes the build, publish the same commit again with
  `eas update --channel production --environment production --message "..."`. Do not republish a preview update into
  production: a bundle carries the `EXPO_PUBLIC_SUPABASE_*` values of the environment it was published with (confirm
  this in step 1). For a risky change start with `--rollout-percentage 10` and raise it with `eas update:edit`.

### T28 Safety gate, D part (Tue 14:00, ui-builder, Sonnet)
```
Task T28 (D part). Use the ui-builder subagent. Owner D. Source: US-FS-01 of the Nov 2026 scope update: without
passing the safety screen there is no further use of the app.
Only edit: src/app/index.tsx, src/app/_layout.tsx, src/app/(tabs)/_layout.tsx, src/app/(onboarding)/**,
src/features/onboarding/**. Reproduce first with a failing jest test: from welcome, "Već imam nalog" opens the account
step, where a sign-in and btn-skip-account both call finishOnboarding(), so sigurnost is never shown; and nothing but
index.tsx guards the tabs. Then: tabs and pushed screens redirect to onboarding until settings.safetyAcceptedAt is set
(A, merged Tue 12:30); the sigurnost CTA calls acceptSafety(); a returning sign-in and the skip continue to sigurnost
when it is not set. A's dev presets and fixtureSettings already set safetyAcceptedAt, so flows that start from
fastself://dev and tests that use withProviders must still land on the tabs: check one of each.
Done when: the jest flow test proves the tabs cannot be reached without acceptance on both paths,
e2e/maestro/01-onboarding.yaml still passes (I run maestro), /verify green.
```
A edits the sign-in buttons in the same `AccountFlow.tsx` for T37 on Wednesday morning, so merge T28 at 18:00.

### T39 Kalendar day detail (Tue 16:00, ui-builder, Sonnet)
```
Task T39. Use the ui-builder subagent. Owner D. Source: the update's screen list: "Pravoslavni kalendar: mjesec, nivo
pravila po danu, detalj dana (meso, mliječno, ulje, riba)".
Only edit src/features/kalendar/**, src/copy/sr/kalendar.ts. The selected-day card also lists what is allowed and what
is not on that day, from forbiddenFor(plan, settings) (A). Reuse the plate from Danas; no rule logic in the UI.
Done when: jest tests for a voda, an ulje, a riba and a mrsno day pass, /verify green.
```
A list of past fasts on Tajmer (start, end, plan) only if the mentor reads "historija" as a list; today it is the
7-day chart.

### T29 AI back on, D part = T14 UI reopened (Wed 10:30, ui-builder, Sonnet, plan mode)
Reopened by the scope update: US-FS-06 and the DoD line "AI vrati usklađen obrok za izabrani dan posta". v1.0 shipped
with the AI entry points hidden. Blocker: the provider's name for the consent text (decided Tue 9:00). Until A has
`meal-suggest` on dev (⚡ Wed 18:00), use `src/lib/api.mock.ts`.
```
Task T29 (D part), which is T14 (UI part) from docs/PLAN.md again. Use the ui-builder subagent.
docs/SCREENS.md §10–11, docs/API.md §1, docs/COPY.md §7. Owner D. Only edit: src/app/asistent.tsx,
src/app/(sheets)/ai-pristanak.tsx, src/features/asistent/**, src/copy/sr/asistent.ts, src/features/profil/** (the
sw-ai row), src/features/danas/** (the entry point). Both routes redirect to Danas today and asistent.ts is empty:
restore the texts from COPY.md §7 and name the provider A confirms. Use suggestMeals from src/lib/api (A). Consent
through setConsents from @/sync/consents. Validate every recipe again on the device with validateRecipe before
rendering. Each recipe says how it fits the day's rule (the update: "obrazloženje u odnosu na pravilo").
Done when: jest proves a forbidden recipe from the mock is never rendered; a "voda" day shows no oil; airplane mode
shows our recipes and the AI error text; /verify green.
```
Wed 10:30: the screen with the mock. Wed 15:00: consent sheet, Profil row, entry point. Thu 14:00: the same against the
real function on dev. Open with the mentor: the update says a suggestion that breaks the rule is not shown; SCREENS.md
§10 shows its title struck through with the reason. Keep §10 until he answers.

### Thu 9:00: A's T37 on the iPhone ⚡ result to A at 10:00
On the preview build: Sign in with Apple (also with "Hide My Email"), Sign in with Google, the sync consent after each,
sign out, then delete the account. Tell A what failed; he fixes it by 13:00. This is a check, not your task.

### T32 Demo flow and iPhone checks, D part (Fri 14:00, main + test-runner, Sonnet)
```
Task T32 (D part). Owner D. Source: the update's demo script (six steps) and the DoD line "aplikacija radi na pravom
telefonu". Write e2e/maestro/09-demo.yaml with the dev clock: onboarding with the safety step; Danas, then Kalendar on
12.4.2026 and 2.5.2027; Vaktija for Podgorica with a method change and a shift of the start of Ramadan; Tajmer start
and the reminder field; asistent on a "voda" day; Privatnost. Do not run maestro yourself; give me the command.
Done when: I paste a green run.
```
Sat 11:00: fill the iPhone and Simulator columns of the device matrix in `docs/QA-LOG.md` by hand. Pull first: A
fills the Android column of the same rows on Friday, and each row is one line.

---

## After this week (no dates yet)

### T30 Recipe library, D part (ui-builder, Sonnet)
After A's T30: the recipe card on the asistent screen shows that a person reviewed it (`reviewedBy`, `reviewedAt`),
and the list comes from `recipesFor`, not from a filter in the screen. US-FS-11.

### T33 Catholic calendar, D part (ui-builder, Sonnet)
Blocker: A's T33 (core, rule pack, database) and the mentor's source for the rules.
```
Task T33 (D part). Use the ui-builder subagent. Owner D. Source: US-FS-08: a Catholic fasting calendar as an
additional tradition, guidance plus manual correction. docs/SCREENS.md §1.2.
Only edit src/features/onboarding/PraksePicker.tsx, src/app/prakse.tsx, src/copy/sr/{onboarding,profil,danas,kalendar}.ts.
Add the choice card choice-catholic under its own group heading. The text says the dates are guidance. Data only
from Settings.practices.catholic and dayPlan (A).
Done when: jest shows the card switches the practice and Danas shows the Catholic reason on a golden day from A's
tests; /verify green.
```

### T34 Widget (main, Sonnet, plan mode)
Blockers: D-27 lists widgets as "later", and a widget library is a dependency outside the fixed stack, so a new
DECISIONS row comes first. It needs native targets, so it ships in a store build, never OTA. iOS also needs an App
Group on the App ID.
```
Task T34. Owner D. Plan only first. Source: US-FS-10: a home screen widget shows today's rule or the timer; the
calendar of rules already loaded works offline.
1. Choose the widget library from the Expo SDK 58 docs (use the Expo plugin, not memory) and give me the DECISIONS row.
2. Native targets for iOS and Android through config plugins; never edit ios/ or android/ by hand.
3. A small widget with today's level and window, or the running IF timer. The data is written by the app from A's core
   function (days ahead); the widget holds no rule logic and shows the right day after midnight with the app closed.
Done when: the widget is right for today and tomorrow on my iPhone and on A's Android phone with the app closed;
/verify green.
```

### T35 Shared view, D part (ui-builder, Sonnet)
Blocker: the form of sharing is not agreed (the update leaves it open), and A's backend. US-FS-09: sharing is explicit.
The screen must say what the other person will see before anything is shared, and offer a way to stop.

### T36 Language, D part (only if the mentor asks for English)
The update lists "jezik" under settings and leaves the demo language open. If English is asked for: a second copy
folder next to `src/copy/sr`, a "Jezik" row in Profil, and every screen checked at the longer English texts.
