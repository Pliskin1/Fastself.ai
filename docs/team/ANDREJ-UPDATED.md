# Andrej: plan za 7.–11.12.

Ti praviš mozak i server aplikacije: pravila posta i sve računanje (core), lokalnu bazu i hookove iz kojih ekrani
čitaju podatke, Supabase bazu sa zaštitom (RLS), edge funkcije i AI, notifikacije, prijavu i sinhronizaciju, brisanje
naloga i izvoz podataka. Na tebi su i spec dokument za mentore, pravne stranice, prodavnice i sajt `fastself-site`.
Radiš na Windowsu, a sve provjeravaš na svom Android telefonu. Danilo radi ekrane i sve što traži Mac ili iPhone.
Ovo je posljednja radna sedmica prije demoa u utorak 15.12. Vikend 12. i 13.12. ne radite, pa je sve što se pokazuje
na demou na oba telefona do **petka u 13:00**. Poslije toga samo proba i ispravke.

**Šta je novo (ponedjeljak 7.12. uveče).** Mentori su odgovorili na svih sedam pitanja; tabela ispod kaže šta iz
svakog odgovora slijedi. Ukratko: Cloudflare je odobren, kalendar Mitropolije je u redu, tabele pravila i podaci za
vaktiju moraju da dolaze sa servera i da se keširaju na telefonu, svako može lično da ispravi pravilo dana, recenzente
nalazimo sami (po jedan za svaku konfesiju), a porodica se povezuje unutar aplikacije, kodom ili linkom. Zato ste
odlučili: ove sedmice se radi **T46 podaci sa servera**, **T43 ručna korekcija dana** i **T45 porodica u aplikaciji**,
uz T31 („Vaskrs” i poređenje), T41 (istorija postova), T40 (landing) i SPEC 1.2. **T30 (biblioteka recepata), T33
(katolički kalendar) i T34 (vidžet) idu poslije demoa.** Nema builda 1.2.0: sve je JavaScript i server i stiže OTA
objavom na instalirane buildove (TestFlight 1.1.0 (2), Play interni test 1.1.0 (4)).

**Danilov odgovor na plan (7.12. kasno uveče) i šta je promijenjeno.**

1. Ispravka dana važi za sve prakse: za svaku „postim / ne postim”, a za pravoslavnu i nivo; vremena se ne mijenjaju.
   T43 je zato veći: tvoj dio traje do 17:00 u utorak, a T45 se pomjera na 17–18:30.
2. Rezervna kopija tabela u aplikaciji i vremena vaktije kao tabela na serveru: dogovoreno. Tabela vremena pokriva
   1.12.2026–31.12.2027; kad istekne, telefon računa ista vremena, pa korisnik ne vidi razliku. Ono što stvarno
   ističe su počeci hidžretskih mjeseci u islamskom paketu: poznati su do 29.11.2027. Poslije toga aplikacija
   nastavlja računskim kalendarom, koji može da odstupi jedan dan (prvi put za Ramazan 2028), dok na server ne
   upišeš novu verziju paketa; izmjena aplikacije za to ne treba.
3. Porodični kod kao snimak **nije odlučen**: vidi „Otvorena odluka: porodični kod” ispod.

## Odgovori mentora (7.12.) i šta iz njih slijedi
| # | Odgovor | Šta slijedi | Ko |
|---|---|---|---|
| 1 | Pravoslavni kalendar: izvor biramo mi, Mitropolija je u redu. Tabela pravila ide na server, ne u kod | T31 poređenje sa kalendarom Mitropolije (četvrtak). T46: nivoi i dobrovoljni postovi izlaze iz koda u pakete; aplikacija čita pakete iz tabele `rule_packs` (već postoji na serveru i javno se čita) i kešira ih | ti |
| 2 | Vaktija: pristup biramo mi. Gradovi, metodi i vremena dolaze sa servera i keširaju se | Ostaje najbliži od 11 gradova (T44 otpada). T46: paket `vaktija` (gradovi, metodi) i tabela vremena na serveru za 1.12.2026–31.12.2027; van tabele i bez keša telefon računa ista vremena | ti; Danilo liste na ekranima |
| 3 | Cloudflare Workers AI odobren za demo i predaju | T29b otpada. Red D-32 dobija „odobrili mentori 7.12.” | Danilo (red odluke) |
| 4 | Ručna korekcija: korisnik lično prilagođava dan i pravilo dana; može i da prijavi netačan dan | T43 za sve prakse (dogovor sa Danilom 7.12.): za svaku „postim / ne postim”, za pravoslavnu i nivo; vremena se ne mijenjaju. Prijava već postoji: Danas i Kalendar otvaraju „Prijavi grešku” sa datumom i tipom „pravilo” | ti jezgro, Danilo ekran |
| 5 | Recenzenti: ljudi iz našeg okruženja, po jedan za svaku konfesiju | Dva imena do srijede 12:00 (pravoslavni i islamski). Listovi za pregled u utorak, primjedbe do četvrtka 18:00, potvrda u `notes.md` i SPEC | oba |
| 6 | Katolički kalendar: odluka naša, uz poštovanje specifikacije | Skup pravila po našem prijedlogu (opšte norme Zakonika, gregorijanski Vaskrs), ali T33 ide poslije demoa; u SPEC kao planirano | — |
| 7 | Porodica se povezuje unutar aplikacije, kodom ili linkom | T45. **Otvoreno:** kod kao snimak praksi bez servera (prijedlog) ili ključ ka podacima na serveru; odluka u utorak do 17:00. T35 (dijeljenje poruke, Danilo je uradio 7.12.) ostaje kao dodatak | ti kod i čuvanje, Danilo ekran |

## Tvoja sedmica
| Dan | Ti radiš | Spajaš do | Danilo ti daje |
|---|---|---|---|
| Pon (uveče) | ovaj plan u PR | — | odobrenje plana do utorka 9:00 |
| Uto | odluka o porodičnom kodu na dogovoru u 9:00, pregled teksta u Danilovom T35 (PR #93) (9–9:30), T41 `fastingSessions.list` (9:30–10:30), T31 „Vaskrs” (10:30–12:30), listovi za recenzente (12:30–13), T43 jezgro: ispravka dana po praksama (14–17), T45 kod porodice i čuvanje članova (17–18:30) | ⚡ T41 u 10:30, ⚡ T31 u 13:00, ⚡ T43 u 17:00, ⚡ T45 u 18:30 | redove odluka u 10:00 (tvoj tekst), T41 ekran u 13:00 |
| Sri | T46 korak 1: nivoi i dobrovoljni postovi u pakete (9–11), korak 2: paket `vaktija` (11–13), korak 3: čitanje sa servera, keš, primjena pri pokretanju, migracija (14–17:30), red u politici privatnosti (17:30–18); listovi kod recenzenata do 12:00 | ⚡ koraci 1 i 2 u 13:00, ⚡ korak 3 u 18:00 | T43 ekran u 13:00, prvu verziju Porodice u 18:00 |
| Čet | prod u svom terminalu: migracija paketa, `meal-suggest` (9–10:30), T31 poređenje sa kalendarom Mitropolije (10:30–13), OTA `preview` na Androidu (13–13:30), T40 landing po dizajnu mentora (14–17), `production` OTA na Play 1.1.0 (17–18) | ⚡ „prod spreman” u 10:30, ⚡ OK sa Androida u 13:30, T40 uživo u 17:00 | ⚡ `preview` objavu u 11:30, 4 screenshota u 13:00 |
| Pet | ispravke iz poređenja i od recenzenata kao nova verzija paketa na serveru, T46 korak 4: tabela vremena na serveru (9–11), SPEC 1.2 + README (11–13), **zamrzavanje 13:00**, PROGRESS, proba demoa na Androidu (15–17) | SPEC u 13:00 | Maestro 09 zelen, iPhone kolonu QA-LOG-a u 13:00 |

⚡ = spoji odmah, ne čekaj termin, jer Danilo čeka na to.

**Dvije stvari koje nisu kod.** (1) Kalendar Mitropolije crnogorsko-primorske za 2026. i 2027. mora biti u rukama do
četvrtka u 10:30 (štampani ili fotografije stranica); na dogovoru u utorak u 9:00 odlučite ko ga nabavlja. (2)
Recenzenti: na istom dogovoru odlučite ko koga pita. Recenzentu treba 30–45 minuta; dobija list za pregled, a vraća
primjedbe i rečenicu da je pregledao. Ime ide u `notes.md` samo uz njegovu saglasnost, inače „recenzent iz zajednice”.

## Otvorena odluka: porodični kod

Danilo nije siguran da je snimak dovoljan, pa ovo **nije odlučeno**. Odlučujete na dogovoru u utorak u 9:00, a
najkasnije do 17:00, kad počinje tvoj dio T45. Ako hoćete mišljenje mentora, pitanje ide ujutro: „Da li je za demo
dovoljno da kod nosi snimak podešavanja, bez servera, ili član porodice mora da vidi izmjene uživo?”

| | Snimak u kodu (kako je u planu) | Živa veza preko servera |
|---|---|---|
| Šta član vidi | stanje od dana kad je kod poslat; poslije izmjene praksi šalje se novi kod | uvijek trenutno stanje |
| Prekid dijeljenja | primalac ukloni člana; poslati kod se ne može povući | dijeljenje se gasi na serveru |
| Podaci | ništa ne ide na naš server | prakse člana (dakle i vjera) stoje na serveru: novi pristanak, izmjena politike privatnosti i odgovora u prodavnicama |
| Posao | staje u ovu sedmicu, bez servera | tabela ili funkcija, zaštita, testovi i tekstovi: 1–1,5 dan tvog rada, kojeg ove sedmice nema ako T46 ostaje cio |
| Zahtjev US-FS-09 | dijeljenje je izričito i ništa ne ide u analitiku: ispunjeno | ispunjeno uz pristanak |

Šta god odlučite, ekran Porodica i jezgro (`FamilyShare`, `familyDayPlan`, čuvanje članova) su isti, pa se utorak i
srijeda rade po planu; razlikuje se samo odakle stižu podaci člana. Format koda ima verziju (`FS1-`), pa živa veza
može doći kasnije kao `FS2-` bez izmjene ekrana.

## Zajednički ritam
- **09:00** dogovor 10 min: šta je spojeno, šta danas, šta blokira.
- **13:00 i 18:00** spajanje: pregledate PR-ove jedan drugom (5–10 min), merge, `git pull`. Ti pokreneš aplikaciju na
  Androidu (`pnpm android`) i provjeriš Danilove ekrane; Danilo tvoje na iPhoneu. Greške u `docs/QA-LOG.md`.
- Kapije: **uto 17:00** odluka o porodičnom kodu; **uto 18:30** T43 i T45 ugovori spojeni (Danilo u srijedu gradi
  na njima); **sri 12:00** oba recenzenta
  imaju listove; **sri 18:00** T46 koraci 1–3 spojeni; **čet 10:30** „prod spreman”; **čet 11:30** `preview` objava;
  **čet 13:30** `production` objava poslije tvog OK sa Androida; **čet 18:00** primjedbe recenzenata; **pet 11:30**
  posljednja OTA objava, samo ako ima šta i ako oba stignete da provjerite do 13:00; **pet 13:00** zamrzavanje;
  **pet 15:00** proba demoa.
- Ako T46 korak 3 nije spojen u srijedu u 18:00: četvrtkova objava ide bez njega, a korak 3 ide u objavu u petak u
  11:30. Ako ni tada nije zelen, u SPEC piše stanje kakvo jeste: tabela je na serveru, aplikacija čita ugrađenu kopiju.
- Ispravka pravila poslije četvrtka ne traži OTA: nova verzija paketa se upiše na server, a telefon je preuzme i
  primijeni pri sljedećem pokretanju. To pokazujemo i na demou.
- Poslije merge-a: `/clear` i novi zadatak u novoj grani. Ti ažuriraš samo A blok u `docs/PROGRESS.md`.

## Pravila da se ne sudarate
- Diraš samo svoje putanje (lista ispod). Ako ti treba izmjena kod Danila, Claude će napisati "ZAHTJEV ZA D: ...":
  pošalji mu to, ne mijenjaj sam.
- Redoslijed u četvrtak: prod migracija i funkcija, OTA `preview`, provjera na oba telefona, OTA `production`.
- Pakete dodaješ samo za svoj dio i u posebnom malom PR-u. Ako `pnpm-lock.yaml` ima konflikt: uzmi verziju iz `main`,
  `pnpm install`, commit.
- Produkciju (prod Supabase, secrets, migracije, upis paketa, slanje u prodavnice, upload u Play) pokrećeš ti ručno,
  nikad Claude.
- Poslije petka 13:00 ništa novo: samo ispravke onoga što demo koristi, i samo ako oba telefona to provjere.

---

# For Claude Code (A sessions)

You are working with **Andrej (A)** on **Windows with an Android phone**. He runs `pnpm android` (phone over USB or an
emulator), never the iOS Simulator. Danilo (D) works in parallel on a Mac with an iPhone. Follow CLAUDE.md. This section
lists what A owns, what he must provide to D (exact signatures, D builds against them), what he consumes, and the
prompt for each task. The human pastes one prompt per session. The demo is on Tue 15 Dec; the code freeze is Fri 11 Dec
at 13:00. There is no native build this week: everything ships by OTA to the installed 1.1.0, so nothing may add a
native dependency, a permission or a config plugin.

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
- `README.md`, `.github/workflows/keepalive.yml`, `.claude/prod-project-ref.txt`
- The separate public repo `fastself-site` (GitHub Pages, D-26): legal pages and, from T40, the landing page.

## A provides to D this week (exact signatures; D codes against these)
| What | Signature | File | Merge by |
|---|---|---|---|
| IF history (T41) | `fastingSessions.list(limit = 30): FastingSession[]`, newest first, finished fasts only (`endedAt !== null`), `deleted = 0`; `FastingSession` unchanged (`id, startedAt, endedAt, targetHours, kind`) | `src/db/repo/fastingSessions.ts` | ⚡ Tue 10:30 |
| "Vaskrs" (T31) | `dayPlan(n, s).title` is `"Vaskrs"` on Easter Sunday (12.4.2026, 2.5.2027); no UI change, the card already shows `title` | `packages/core/rule-packs/orthodox.*.json`, pack version bumped | ⚡ Tue 13:00 |
| day override (T43), every practice | from `@fastself/core`: `DayOverride = { orthodox?: FoodLevel; islamic?: boolean; ifOn?: false; reason: string }`: `orthodox` is the level kept that day (`mrsno` = "ne postim"); `islamic` covers Ramadan and a voluntary fast (`true` = "postim", `false` = "ne postim"); `ifOn: false` = no IF that day. `Settings.dayOverrides: Record<DayNum, DayOverride>`, local only, never synced. `overrideRows(n, s): OverrideRow[]`, one row per practice that is on: `{ practice: 'orthodox' \| 'islamic' \| 'if'; computedFast; fast; computedLevel?; level?; canFast; overridden }`. `withDayOverride(s, n, change \| null)` returns the new `dayOverrides` for `useUpdateSettings()`; `null` resets the day. `DayPlan.overridden: boolean`. `ruleLevel` stays the computed Orthodox level; `level`, `orthFast`, `ramadanDay`, `nafilaFast`, `ifHours` and `window` say what this person does that day, so the cards need no new logic. Times never change | core, `src/db/repo/settings.ts`, `src/store/settings.ts` | ⚡ Tue 17:00 |
| family (T45) | from `@fastself/core`: `FamilyShare = { v: 1; name: string; practices; ifPlan; strictness; city; prayerMethod; ramadanShift }`; `familyShareOf(settings, name): FamilyShare`; `encodeFamilyCode(share): string` (`FS1-` + base64url); `decodeFamilyCode(text): FamilyShare \| null` (takes the bare code or a `fastself://porodica?k=` link); `familyDayPlan(n: DayNum, share): DayPlan`. From `@/hooks`: `useFamily(): { members: FamilyMember[]; add(code: string): Promise<FamilyMember \| null>; remove(id: string): void }` (`add` is async so that a code backed by the server can replace the snapshot without a change of the screen), `FamilyMember = { id; name; share; addedAt }`. The form of the code is an open decision | core, `src/db/repo/family.ts`, `src/hooks/index.ts` | ⚡ Tue 18:30 |
| reference data in core (T46) | `rulePackVersion(): string` = the active Orthodox pack, bundled or from the server (`RULE_PACK_VERSION` stays exported and is the bundled one); `getCities(): { id; name; lat; lng }[]`; `getMethods(): { id; name }[]`; `CITIES` keeps its shape and reflects the active data; `CityId` and `PrayerMethod` become `string` | core | ⚡ Wed 13:00 |
| reference data on the phone (T46) | applied from the local cache before the first render; refreshed in the background at most once a day (versions are compared first; a pack is downloaded only when its version changed); a new version is used from the next app start. Nothing for D to call | `src/lib/api.ts`, `src/db/repo/reference.ts`, `src/store/**`, `src/sync/**` | ⚡ Wed 18:00 |
| prod (Thu) | pack rows and `meal-suggest` on prod; "prod spreman" | prod project | ⚡ Thu 10:30 |
The signatures delivered in the weeks of 23 Nov and 1 Dec stay as they are (`docs/team/ANDREJ.md` and
`git show 45b1f71:docs/team/ANDREJ-UPDATED.md`, "A provides to D"): `settings.safetyAcceptedAt`, `acceptSafety()`,
`signInGoogle()`, `suggestMeals`, `setConsents`. Never rename them. If D asks for a change ("ZAHTJEV ZA A"), add it
without breaking the old signature.

## A consumes from D this week
- Tue 9:00: his T35 PR #93 (a day or a week as a message). You review only the text against the rules: level, window
  and practice names must match `dayPlan`; an exception day must not leak its reason. Do not edit his files.
- Tue 10:00: one PR with the decision rows. The proposed text is in "Decision rows for D" below: reference data from
  the server with a phone cache, the per-user day override, family linking by a code, the official calendar and the
  reviewers, what moved after the demo, and the new status of D-32 and D-33.
- Tue 13:00: his T41 history list on the iPhone against your `list()`.
- Wed 13:00: his T43 screen; Wed 18:00: the first version of Porodica (T45).
- ⚡ Thu 11:30: the OTA update on `preview`; you check it on the Android preview build and say OK by 13:30.
- Thu 13:00: four iPhone screenshots for the landing page (Danas, Kalendar, Vaktija, Šta da jedem).
- Thu 13:30: the OTA update on `production`; you check it on the Play 1.1.0 (4) build at 17:00.
- Fri 13:00: Maestro `09-demo.yaml` green with the new steps, and the iPhone column of `docs/QA-LOG.md`.
- If something you need from D is missing, write "ZAHTJEV ZA D: ..." and continue with a local component inside your
  own feature folder.

## Tasks and prompts (paste one per session, after `/clear`, on a new branch `t/<id>-<name>`)

### Decision rows for D (ZAHTJEV ZA D; proposed text, he pastes it on Tue 9:15)
`docs/DECISIONS.md` is edited by D. The ids assume D-33 (his PR #92) is the last row before these. If he disagrees
with a row, you settle it at the 9:00 sync before he pastes it.
```
| D-34 | Reference data (rule packs, cities, prayer time methods and, later, a table of times) is published in `rule_packs` on the server. The app reads it with the anon key, caches it on the phone and uses it from the next start; the copy bundled in core is only the seed for a first start without network. A server pack is used only if it passes core's schema and is not older than the bundled one. The table of times covers 1 Dec 2026 to 31 Dec 2027 and the phone computes the same times outside it; Hijri month starts are known to 29 Nov 2027 and are extended by a new pack version. Extends D-06, replaces "remote rule-pack updates: later" in D-27 | Mentors, 7 Dec: the rule table lives on the server, not in code; cities, methods and times come from the server and are cached on the phone. The request is the same for every user and carries no user data; the app still works offline and as a guest. D agreed on 7 Dec to the bundled seed and to times as a table | fixed |
| D-35 | A user can correct a single day for himself, for every practice: "postim / ne postim" per practice and, for the Orthodox one, also the level (`Settings.dayOverrides`, on the phone only, never synced). Times never change. The card says the day was corrected by hand and the computed rule stays visible. A wrong calendar day is reported with the existing report sheet | Mentors, 7 Dec: every user can adjust a day for himself, including the day's rule, and report a wrong day. The update's CalendarOverride is per tradition; D proposed this form on 7 Dec | fixed |
| D-36 | Family is linked inside the app by a code or a `fastself://porodica` link. Proposed form: the code is made on the phone and carries a snapshot (name, practices, fasting measure, IF plan, city, prayer method, Ramadan shift; never allergies, safety answers, exceptions or day corrections), with no server, no account and nothing in analytics. The other form is a key to the member's data on the server: always current and it can be switched off, but practices leave the phone, so consent, the privacy policy and the store answers change. T35 (a day or a week as a message) stays as an addition | Mentors, 7 Dec: the family connects inside the app, by a code or a link (US-FS-09: sharing is explicit, nothing in analytics). A snapshot needs no server and no native change, so it fits the week | **open**: D is not sure a snapshot is enough; D and A decide on Tue 8 Dec |
| D-37 | The official source for the Orthodox calendar check is the church calendar of the Mitropolija crnogorsko-primorska (2026 and 2027). Each rule table is reviewed by one person from our circle per confession; a name is recorded only with consent | Mentors, 7 Dec: the source is our choice and the Mitropolija is fine; reviewers come from our own circle | fixed |
| D-38 | After the demo: T30 reviewed recipe library, T33 Catholic calendar (general norms of the Code of Canon Law, cann. 1250 to 1253, Gregorian Easter), T34 widget (D-33) with build 1.2.0. No native build in the week of 7 Dec | The mentors' answers of 7 Dec added T43, T45 and T46 to the last week; these three do not fit before the freeze on 11 Dec | later |
```
D-32 gets "approved by the mentors on 7 Dec for the demo and the hand-in" in its status; D-33 gets "after the demo".

### T41 IF history, A part (Tue 9:30, main, Sonnet) ⚡ merge at 10:30
```
Task T41 (A part). Owner A. Source: US-FS-04 "vidim historiju" and its AC "historija čuva početak, kraj, raspored";
the Tajmer screen shows only the 7-day chart. Only edit apps/mobile/src/db/repo/fastingSessions.ts and
src/db/__tests__/repos.test.ts. Add fastingSessions.list(limit = 30): FastingSession[]: finished fasts only
(ended_at IS NOT NULL, deleted = 0), newest first, at most limit rows. Tests: order, the running fast is left out,
deleted rows are left out, limit. No hook, no UI: D reads the repo directly as useTimer.ts does for last7().
Done when: jest repo tests green, /verify green.
```

### T31 "Vaskrs" on the day card (Tue 10:30, rules-engine, Sonnet) ⚡ merge at 13:00
Demo step 2 opens Kalendar on 12.4.2026 and 2.5.2027; today the card says "Svijetla sedmica, sedmica poslije Vaskrsa".
```
Task T31, step 2. Use the rules-engine subagent. Owner A. Source: the update's demo script, step 2: "danas i Vaskrs
ove i sljedeće godine". Only edit packages/core/rule-packs/**, packages/core/src/rules/**, packages/core/test/**.
Test first: dayPlan on 12.4.2026 and 2.5.2027 has title "Vaskrs" and level mrsno; the rest of Svijetla sedmica keeps
its title; one golden row per year 2026 to 2030 from test/golden/easter.ts. Then name Easter Sunday in the pack as
data (a one-day entry that wins over the week), not as a special case in code. Bump the pack version. Do not change
any other level: every existing golden test stays green.
Done when: core tests green, pnpm build:edge, /verify green.
```

### Review sheets for the two reviewers (Tue 12:30, main, Sonnet)
The mentors' answer 5: one reviewer per confession, from our own circle. Each gets one readable sheet, not raw output.
```
Owner A. Only edit docs/reference/sources/**. From pnpm --filter @fastself/core run print-days 2026-01-01 2027-12-31
(orthodox) and the same with ramadan,nafila, write two Montenegrin sheets a person can check in 30 to 45 minutes:
review-orthodox-2026-2027.md: Easter both years; the four fasts with first and last day and the level per weekday;
the one-day fasts; the Wednesday and Friday rule; the fast-free weeks; the feast days that relax a fast; what each
level allows (meat, dairy, oil, fish). review-islamic-2026-2027.md: first and last day of Ramadan 2027 and the Hijri
month starts the app uses with their source; the voluntary fasts the app suggests; zora and akšam for Podgorica for
the first week of Ramadan with the IZ CG method; what the +1/-1 day shift does. Each sheet ends with three lines for
the reviewer: what is wrong, what is missing, "pregledao/la, datum". Keep the raw print-days output next to them as
orthodox-days-2026-2027.txt and islamic-days-2026-2027.txt. No invented rules: every line comes from core's output.
```
Send the sheets on Tuesday evening or Wednesday morning. Remarks come back by Thu 18:00; each becomes a row in
`notes.md` and, if it changes a rule, a new pack version published on the server (no OTA).

### T43 Manual correction of a day, A part (Tue 14:00, rules-engine, Sonnet, plan mode) ⚡ merge at 17:00
The mentors' answer 4: every user can adjust a day for himself, including the day's rule. Agreed with D on 7 Dec: the
correction covers every practice, "postim / ne postim" for each and, for the Orthodox one, also the level; times never
change. What already exists: the Ramadan start shift, the minute corrections for zora and akšam, the whole-day
exception "Danas ne postim", the pick of a suggested voluntary day (`nafilaDays`) and the report sheet opened from
Danas and Kalendar with the date. Demo step 3 asks for an example of a manual correction in Ramadan.
```
Task T43 (A part). Use the rules-engine subagent. Plan first, then build. Owner A. Source: the update's
CalendarOverride (date, tradition, adjustment_reason, adjusted_rule), the state "Calendar day: computed / manually
overridden", demo step 3 "primjer ručne korekcije", and the mentors' answer of 7 Dec.
Only edit packages/core/**, apps/mobile/src/db/**, src/store/**, src/hooks/**, src/lib/export.ts and their tests;
src/features/plan/** only if a test shows it needs a change.
Types: DayOverride = { orthodox?: FoodLevel; islamic?: boolean; ifOn?: false; reason: string } (reason at most 80
characters, may be empty). Settings.dayOverrides: Record<DayNum, DayOverride>, stored in kv as JSON like exceptions,
local only, never synced, included in the export, cleared by "Obriši podatke sa telefona", changed through the
existing updateSettings patch (no new store function).
dayPlan honours an override only for a practice that is on:
- orthodox: the level kept that day; mrsno means "ne postim". plan.level is the override and plan.orthFast follows
  it; plan.ruleLevel and the reasons stay as computed.
- islamic = false on a Ramadan day: the fast is not kept. plan.ramadanDay is 0, there is no dawn-to-sunset window,
  plan.kaza is true and the day counts in kazaCount exactly as an exception day does; title and sub say it is a
  Ramadan day to make up. If no other fast applies, the headline is 'none'.
- islamic = true outside Ramadan: a dawn-to-sunset fast that day (nafilaFast, the same window as a picked voluntary
  day), also when only the Ramadan practice is on. Not possible on the days nafilaSuggestion already excludes as
  feast days (1 ševval, 10 to 13 zul-hidždže). islamic = false on a picked voluntary day: not kept.
- ifOn = false: no IF that day (ifHours 0). Nothing ever turns IF on for a minor.
- Prayer times and the times of a window never change. The whole-day exception still wins over every override.
- plan.overridden is true when an override changes the day. The reason never goes into title or sub, because they
  are shared (the T35 message, the family view).
The plan fields keep meaning "what this person does that day" (level, orthFast, ramadanDay, nafilaFast, ifHours,
window), so the code that reads them needs no change. Prove it with one test each for the Plan tab model
(src/features/plan/model.ts), the notification plan, the range statistics and the meal validation.
For D's sheet: overrideRows(n, s) returns one row per practice that is on ('orthodox'; 'islamic' when Ramadan or the
voluntary practice is on; 'if' when IF is on and the user is not a minor): { practice, computedFast, fast,
computedLevel?, level?, canFast, overridden }, where computed* is the day without dayOverrides. withDayOverride(s, n,
change | null) returns the new dayOverrides: change is { orthodox?: FoodLevel | null; islamic?: boolean | null;
ifOn?: boolean | null; reason?: string }; a field equal to what the rules give is dropped, a day with no field left
is dropped, the reason is trimmed, what is not allowed is ignored, and null resets the day.
Tests: each practice in both directions; Orthodox voda to ulje allows oil and mrsno to voda forbids it; a Ramadan day
switched off has no iftar reminder and raises kazaCount; a fast switched on outside Ramadan has that day's own zora
and akšam; 1 ševval cannot be switched on; IF switched off inside Ramadan keeps the Ramadan window; a minor gets no
IF row; an exception day ignores overrides; the next day is untouched; the reason is in neither title nor sub.
Done when: core and jest green, pnpm build:edge, /verify green.
```

### T45 Family in the app, A part (Tue 17:00, rules-engine, Sonnet) ⚡ merge at 18:30
The mentors' answer 7: the family connects inside the app, by a code or a link. **Open (D is not sure, 7 Dec):**
whether the code carries a snapshot of what the person shares (the form planned here: no server, no account, nothing
in analytics; after a change of practices he sends a new code) or is a key to the member's data on the server. You
decide with D by Tue 17:00 ("Otvorena odluka: porodični kod" above). The prompt below builds the snapshot. For a live
link everything in it except the codec is still needed, so if you choose the live link, build step 1 without
encodeFamilyCode and decodeFamilyCode and plan the server part with D before writing more.
```
Task T45 (A part). Use the rules-engine subagent. Owner A. Source: US-FS-09: a shared family view; sharing is
explicit; another person's regime never goes to analytics; the mentors' answer of 7 Dec: linking by a code or a link.
Only edit packages/core/** (new src/family/**), apps/mobile/src/db/repo/**, src/hooks/**, src/store/**,
src/lib/export.ts and their tests. No new dependency: base64url by hand or with what the stack has.
1. core: FamilyShare = { v: 1, name (1 to 24 characters), practices, ifPlan, strictness, city, prayerMethod,
   ramadanShift } with a zod schema. Never in it: allergies, diets, custom avoid words, safety answers, exceptions,
   day overrides, picked voluntary days (nafilaDays), slava, minute offsets, the account. So the family view shows
   a day by the member's practices, not by his choices for single days. familyShareOf(settings, name).
   encodeFamilyCode(share) returns "FS1-" plus base64url of compact JSON; decodeFamilyCode(text) accepts the bare
   code or a fastself://porodica?k=<code> link, trims spaces and line breaks, and returns null for anything that
   fails the schema or is longer than 600 characters. familyDayPlan(n, share) = dayPlan with DEFAULT_SETTINGS plus
   the share.
2. app: src/db/repo/family.ts keeps members in kv as JSON (id, name, share, addedAt), at most 12, local only, never
   synced, never sent anywhere; cleared by "Obriši podatke sa telefona"; left out of the export (it is other people's
   data). useFamily() in src/hooks/index.ts: members, add(code) (async; resolves to null when the code is invalid or
   the list is full; the same name replaces the older entry), remove(id). add is async so that a code backed by the
   server can replace the snapshot later without a change of the screen.
Tests: round trip for every practice combination; a tampered or truncated code gives null; a share never contains
the forbidden fields (a test walks the encoded JSON keys); familyDayPlan of a Ramadan share on a Ramadan day has the
Ramadan window for the share's city.
Done when: core and jest green, /verify green.
```

### T46 Reference data from the server (Wed 9:00, rules-engine then supabase-backend, Sonnet, plan mode)
The mentors' answers 1 and 2: the rule table lives on the server, not in code; cities, methods and times come from the
server and are cached on the phone. What exists: `public.rule_packs (id, version, data, published_at)` on dev and prod,
readable by `anon`, seeded with the Orthodox and Islamic packs in November; the app never reads it and uses the copy
bundled in core. Principle for all four steps: **the server is the source, the phone keeps a cache, the bundled copy is
only the seed** for a first start without network. A pack from the server is used only if it passes core's schema and
its version is not older than the bundled one; otherwise the bundled one stays. The request carries no user data and is
the same for every user (all packs, all cities), so it says nothing about a person's practice.
```
Task T46. Owner A. Plan only first, for all four steps; then I start one session per step. Source: the mentors'
answers of 7 Dec (rule table on the server, not in code; cities, methods and times from the server, cached on the
phone); the update's NFR "rule tabele kao podaci, ne hard-coded logika"; D-06.
Step 1 (rules-engine; packages/core/** only): move the last rule tables out of code. FORBID (level -> forbidden
  categories) becomes a `levels` table in the Orthodox pack; the voluntary Islamic fasts in nafilaSuggestion become a
  `voluntary` table in the Islamic pack (Hijri day ranges, weekdays, excluded days, name, source per entry). Code only
  evaluates the tables. The edge bundle takes `levels` from the same bundled JSON. Behaviour does not change: every
  golden test stays green; add one test per table row. Bump both pack versions.
Step 2 (rules-engine; packages/core/** only): a third pack, vaktija: cities (id, name, lat, lng) and methods (id,
  name, base method, angles, minute offsets, source). CITIES and methodParams read it. getCities(), getMethods().
  CityId and PrayerMethod become string, in the settings schema too; a stored city or method that the active pack
  does not know falls back to podgorica and izcg. The 11 cities and the four methods give the same times as today to
  the minute (golden test). In the plan, say what a build that cannot take the update (iOS 1.0.0, where city and
  method are closed lists) does when a new id reaches it through sync; until that is answered, the server pack keeps
  the same 11 cities and four methods.
Step 3 (rules-engine, then supabase-backend):
  a. core: setReferenceData({ orthodox?, islamic?, vaktija? }) validates each pack with its schema, ignores one that
     fails or is older than the bundled one (versions compared as numbers, part by part: 0.10 is newer than 0.9), and
     replaces the active pack; rulePackVersion() returns the active Orthodox version; RULE_PACK_VERSION stays as the
     bundled version. setPrayerTable(table | null) takes an optional table of times (first day, then city -> method
     -> six minute values per day); prayerTimes uses it when it covers the day, the city and the method, and
     computes otherwise, so the end of the table changes nothing the user sees; user offsets are added last in both
     paths.
  b. app: fetchReferenceData() in src/lib/api.ts reads id and version of all rows of rule_packs with the anon client,
     then the data of only the rows whose version differs from the cached one (the table of times is about 440 KB for
     13 months, so it must not be downloaded every day); nothing else is in the request. src/db/repo/reference.ts
     caches each row and the fetch time in kv. On start, before settings are rehydrated, the cached packs go into
     setReferenceData. The table of times (row vaktija-times) is checked once when it is downloaded, kept under its
     own key and read on first use, not at start, so a cold start does not parse it. A refresh runs in the
     background at most once every 24 hours, for guests too, and never blocks or changes a running session: the new
     version is used from the next start. Offline, a failed fetch and a bad row leave everything as it was. A row
     with an id this build does not know is ignored.
  c. server: one migration that upserts the three packs at their new versions from the core files (same generator
     comment as 2026112402_seed_rule_packs.sql); pgTAP: anon and authenticated can select, nobody can write through the
     API, the three ids exist. supabase db reset and supabase test db locally; I push to dev.
Step 4 (rules-engine; Fri 9:00, only if steps 1 to 3 are live): a script next to print-days that writes the table of
  times for all cities and methods, 1 Dec 2026 to 31 Dec 2027 (396 days, about 440 KB, 106 KB compressed), computed
  by core, and the SQL that upserts it as the row vaktija-times. Tests: table and computation agree for every row; a
  day after the last one (1 Jan 2028) gives the computed times; a city or a method missing from the table is
  computed. I run the SQL on dev and on prod by hand; no app change and no OTA, because step 3 already reads it.
Done when: core, jest, deno and pgTAP green; pnpm build:edge; on my Android phone against dev: the footer version
follows a version I change on the server after two restarts, airplane mode keeps the cached version, and a broken row
on the server changes nothing; /verify green.
```
Sessions: step 1 Wed 9:00, step 2 Wed 11:00, step 3 Wed 14:00, step 4 Fri 9:00. Steps 1 and 2 change `core.js`, so
`meal-suggest` is deployed again on Thursday. If step 3 slips past Wed 18:00 it goes into Friday's 11:30 update; if
step 4 does not fit, SPEC says: cities and methods come from the server, times are computed on the phone from them.

What runs out and when (D's question of 7 Dec; read from the code that day):
- Prayer times never run out. `prayerTimes` computes any date from the city and the method. The server table (to
  31 Dec 2027) only replaces the computation while it covers the day, and it is made by the same code, so its end
  changes nothing the user sees. A new table is one SQL statement on the server, with no app update.
- The Orthodox pack holds no years: Easter is computed and the Julian offset is valid to 2099.
- The Hijri month starts in the Islamic pack do run out. Ten months are known, from 10 Nov 2026 to 29 Nov 2027
  (Ramadan 2027 starts on 8 Feb). After the last one `hijriDate` continues with the arithmetic calendar aligned to
  it, which can be a day off, so Ramadan 2028 (about 28 Jan 2028) is an estimate until a new pack version with the
  months of 1449 is published on the server. The user's +1/-1 day shift covers him until then. Write the date into
  `notes.md` and SPEC as a known limit; nothing in the UI marks such dates as approximate yet.

### Privacy policy line for T46 and T45 (Wed 17:30, main, Sonnet)
```
Owner A. Only edit docs/legal/** and docs/store/metadata.md. Add: the app downloads public reference data from our
server (fasting rule tables, the list of cities, prayer time methods and times); the request is the same for every
user and carries no personal data. Family: the code is made on the phone and sent by the user through an app he picks;
it holds the name he typed, his practices, fasting measure, IF plan, city, prayer time method and Ramadan day shift;
whoever gets the code can read them; we never receive or store it. Montenegrin and English, no placeholders. Tell me
which sentences D must mirror in the app's Privatnost text.
```
The family sentences describe the snapshot. If Tuesday's decision is the live link, they must say instead what goes
to the server and under which consent, and the App Privacy and Data safety answers change with them; otherwise those
answers do not change. Republish `fastself-site` on Thursday with the prod step.

### Thu 9:00–10:30, prod, you in your terminal, not Claude ⚡ "prod spreman" at 10:30
`supabase db push --remote` against prod with the pack migration (the ref is in `.claude/prod-project-ref.txt`; link,
push, link back to dev), `pnpm build:edge`, `supabase functions deploy meal-suggest`, `curl` the health function, then
read `rule_packs` with the anon key and check the three versions. Tell D "prod spreman"; he publishes the OTA on
`preview` at 11:30.

### T31 comparison with the Mitropolija calendar (Thu 10:30, you with the calendar; Claude only writes the rows)
The mentors accepted our proposal. Photos of the pages go into `docs/reference/sources/` first.
```
Task T31, step 1. Owner A. Source: DoD "tačna pravoslavna pravila i datumi Vaskrsa za tekuću i sljedeću godinu,
provjereni protiv zvaničnog kalendara"; official source: the church calendar of the Mitropolija crnogorsko-primorska
(mentors, 7 Dec). Only edit docs/reference/sources/** and, for fixes, the Orthodox pack and its tests. I paste what
the calendar says for each date I checked (Easter, the four fasts' boundaries, the one-day fasts, the fast-free
weeks, ten Wednesdays and Fridays, 2026 and 2027). Compare with orthodox-days-2026-2027.txt, list every difference,
and change nothing until I decide each one. Then: one golden row per fix, pack version bumped, one signed row per
check in notes.md (date, who, source, result), and the SQL that publishes the new pack version.
Done when: notes.md has the rows, core tests green, /verify green.
```
A fix reaches the phones as a new pack row on prod (you, by hand), not as an OTA. The bundled copy gets the same fix
in the PR, so a fresh install starts from it.

### Thu 13:00–13:30: OTA check on Android
The preview build on your phone gets D's `preview` update. Force-close and reopen up to twice; the Profil footer shows
the new update id and the pack version from the server. Check: Kalendar on 12.4.2026 says "Vaskrs"; Tajmer shows the
history list; a day can be corrected and reset for each practice you have on; your own family code added on D's
phone shows your day there, and his on yours; Vaktija lists 11 cities and four methods; airplane mode changes
nothing. Say OK to D by 13:30, or what failed. At 17:00 the same on the Play 1.1.0 (4) build after the `production`
publish.

### T40 Landing page (Thu 14:00, main, Sonnet, in the `fastself-site` repo)
The mentors deliver the design on Thursday. The page goes to the root of `fastself-site` (GitHub Pages, already live
with privacy, terms and support), so no new host, account or DNS this week. If the design needs a different host, decide
it with D at 13:00, not alone.
```
Task T40. Owner A. Repo fastself-site (not the app repo). One static index page in Montenegrin from the design the
mentors sent (I paste the file names). No analytics, no cookies, no trackers, no external scripts; fonts and colours
from docs/DESIGN-SYSTEM.md of the app repo where the design leaves them open. Content: what the app does (three kinds of
fasting and their combinations), four screenshots from D, the privacy principles, links to the existing privacy, terms
and support pages, the contact address from docs/store/metadata.md. Store buttons say "uskoro" until a listing is
public. Done when: the page builds locally, every link opens, and it reads well at 360 px width.
```
Then publish, open it on your phone and on D's iPhone, and put the address into `docs/SPEC.md` and `README.md` on
Friday.

### T32 Spec 1.2 and README (Fri 11:00, main, Sonnet), merge at 13:00
```
Task T32, version 1.2. Owner A. Only edit docs/SPEC.md and README.md. SPEC: version 1.2, date 11.12.2026; the
mentors' seven answers of 7 Dec and what we did for each; the US-FS-01 to 11 table with the state after this week
(reference data from the server with a phone cache, manual correction of a day for every practice, family linked in
the app by a code, history list, "Vaskrs"); the calendar comparison and the two reviewers with the dates; the known
limits with their dates (table of times to 31 Dec 2027, Hijri month starts to 29 Nov 2027) and what the app does
after them; what is planned after the demo and why (reviewed recipe library, Catholic calendar with the rule set we
chose, widget, live family link through the server unless built this week, English); the demo table with the new
steps; the landing page address. README: the landing page, the version on each store, where the rule tables live
now. Montenegrin, max 12 pages, no placeholders.
```
Export with `pandoc docs/SPEC.md -o SPEC.docx`. Then the A block of PROGRESS.md, and the rehearsal at 15:00 on the
Android phone: the six demo steps from SPEC §11, then the history list, a corrected day, the family view, and a pack
version changed on the server and picked up by the phone.

## After the demo (decided 7 Dec; prompts in `git show 45b1f71:docs/team/ANDREJ-UPDATED.md` where they existed)
- **T30 Recipe library with review.** Constraint found on 7 Dec: `RecipeSchema` is strict and the installed apps parse
  AI recipes with it, so review data must live next to the library (`reviewOf(id)`), never as new recipe fields.
- **T33 Catholic calendar.** The mentors left the rule set to us: the general norms of the Code of Canon Law
  (cann. 1250–1253) with the Gregorian Easter, as a fourth pack on the server; it needs a third reviewer.
- **T34 Widget days** for D's widget (D-33), with the 1.2.0 native build.
- **T45 live family link** through the server (a key or accounts, RLS, a sharing consent), if the decision of 8 Dec
  keeps the snapshot for the demo.
- Hijri month starts after 29 Nov 2027: publish the months of 1449 as a new Islamic pack version when the source has
  them, and mark dates past the known months as approximate in the UI (D).
- T36 English, QA-001 exact alarms, T42 own ingredients if D did not reach it, the AI 7-day plan (F-11).
- Dropped: T29b (Cloudflare is approved) and T44 (the mentors left the vaktija approach to us; cities stay).
