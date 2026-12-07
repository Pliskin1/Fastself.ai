# Danilo: plan za 7.–11.12.

Ti praviš sve što korisnik vidi i dodiruje: dizajn sistem, navigaciju, onboarding, Danas, Kalendar, Tajmer, Profil,
Šta da jedem i prijavu. Ti si jedini sa Macom i iPhoneom, pa su tvoji i Simulator, Maestro E2E, konfiguracija
aplikacije, buildovi i OTA objave. Andrej pravi mozak i server aplikacije (pravila posta, lokalna baza, Supabase, AI,
prijava, sync) i sve provjerava na Androidu. Ovo je posljednja radna sedmica prije demoa u utorak 15.12. Vikend 12. i
13.12. ne radite, pa je sve što se pokazuje na demou na oba telefona do **petka u 13:00**. Poslije toga samo proba i
ispravke. Kad ti treba nešto od Andreja, a on to još nije spojio, radiš sa mockom i ne čekaš. Neke tvoje stvari Andrej
čeka (označene ⚡): njih spajaš čim su gotove.

**Šta je novo (ponedjeljak 7.12. uveče).** Mentori su odgovorili na svih sedam pitanja; tabela ispod kaže šta iz
svakog odgovora slijedi. Dva odgovora mijenjaju tvoju sedmicu: porodica mora da se poveže **unutar aplikacije, kodom
ili linkom** (dijeljenje poruke, tvoj T35 od danas, nije dovoljno samo), i svaki korisnik mora moći da **lično ispravi
pravilo dana**. Zato ste odlučili: ti radiš **T45 Porodica** i **T43 ekran za korekciju dana**, uz T41 (istorija
postova) i OTA objavu u četvrtak. **T34 vidžet ide poslije demoa**: nema builda 1.2.0, grana `t/34-widget` i red D-33
ostaju za kasnije. Andrej radi T46 (tabele pravila i podaci za vaktiju dolaze sa servera), jezgro za T43 i T45,
poređenje sa kalendarom, landing i SPEC 1.2. T30 (biblioteka recepata) i T33 (katolički) takođe idu poslije demoa. Sve
što radimo je JavaScript i server i stiže tvojom OTA objavom na instalirane buildove (TestFlight 1.1.0 (2), Play
interni test 1.1.0 (4)).

**Tvoj odgovor na plan (7.12. kasno uveče) je ugrađen.**

1. Ispravka dana važi za sve prakse, kako si predložio: za svaku „postim / ne postim”, a za pravoslavnu i nivo;
   vremena se ne mijenjaju. T43 ekran zato ima red po praksi, a Andrejev ugovor stiže u 17:00 umjesto u 16:30.
2. Rezervna kopija tabela i vremena vaktije kao tabela: upisano kao dogovoreno. Provjera koju si tražio: tabela
   vremena pokriva 1.12.2026–31.12.2027 (oko 440 KB); kad istekne, telefon računa ista vremena, pa korisnik ne vidi
   razliku. Ono što stvarno ističe su počeci hidžretskih mjeseci: poznati su do 29.11.2027. Poslije toga aplikacija
   nastavlja računskim kalendarom, koji može da odstupi jedan dan (prvi put za Ramazan 2028), dok Andrej ne upiše
   novu verziju paketa na server; nova objava aplikacije za to ne treba.
3. Porodični kod kao snimak **nije odlučen**: vidi „Otvorena odluka: porodični kod” ispod.

## Odgovori mentora (7.12.) i šta iz njih slijedi
| # | Odgovor | Šta slijedi | Ko |
|---|---|---|---|
| 1 | Pravoslavni kalendar: izvor biramo mi, Mitropolija je u redu. Tabela pravila ide na server, ne u kod | Poređenje sa kalendarom Mitropolije (četvrtak). T46: aplikacija čita pakete pravila sa servera i kešira ih; verzija u podnožju Profila je ona koja je stvarno u upotrebi | Andrej; ti dva reda koda (T46 D dio) |
| 2 | Vaktija: pristup biramo mi. Gradovi, metodi i vremena dolaze sa servera i keširaju se | Ostaje najbliži od 11 gradova. Liste gradova i metoda na ekranima čitaju se iz podataka, ne iz tekstova. Tabela vremena pokriva 1.12.2026–31.12.2027; van nje telefon računa ista vremena | Andrej; ti liste (T46 D dio) |
| 3 | Cloudflare Workers AI odobren za demo i predaju | Red D-32 dobija „odobrili mentori 7.12.” | ti (red odluke) |
| 4 | Ručna korekcija: korisnik lično prilagođava dan i pravilo dana; može i da prijavi netačan dan | T43 ekran za sve prakse (tvoj prijedlog): za svaku „postim / ne postim”, za pravoslavnu i nivo; vremena se ne mijenjaju. Prijava već postoji: tvoje kartice u Danas i Kalendaru otvaraju „Prijavi grešku” sa datumom | Andrej jezgro, ti ekran |
| 5 | Recenzenti: ljudi iz našeg okruženja, po jedan za svaku konfesiju | Dva imena do srijede 12:00; na dogovoru u utorak odlučite ko koga pita. Andrej šalje listove za pregled | oba |
| 6 | Katolički kalendar: odluka naša, uz poštovanje specifikacije | T33 ide poslije demoa, sa skupom pravila koji smo predložili | — |
| 7 | Porodica se povezuje unutar aplikacije, kodom ili linkom | T45 Porodica. **Otvoreno:** kod kao snimak praksi bez servera (prijedlog) ili ključ ka podacima na serveru; odluka u utorak do 17:00. T35 ostaje kao dodatak | Andrej kod i čuvanje, ti ekran |

## Tvoja sedmica
| Dan | Ti radiš | Spajaš do | Andrej ti daje |
|---|---|---|---|
| Pon (uveče) | pročitaj i odobri plan (Andrejev PR) | odobrenje do utorka 9:00 | plan u PR-u |
| Uto | odluka o porodičnom kodu na dogovoru u 9:00, redovi odluka u jednom PR-u (9:15–10), merge T35 poslije Andrejevog pregleda teksta, T41 istorija postova u Tajmeru (10–13), T43 ekran „Ispravi dan” sa redom po praksi (14–18, do 17:00 sa mockom) | odluke u 10:00, T41 u 13:00 | pregled T35 u 9:30, ⚡ `fastingSessions.list` u 10:30, ⚡ „Vaskrs” u 13:00, ⚡ T43 ugovor u 17:00, ⚡ T45 ugovor u 18:30 |
| Sri | T43 završetak i provjera na iPhoneu (9–10:30), T45 Porodica: moj kod, dodavanje člana, lista, dan i sedmica člana (10:30–18) | T43 u 13:00, prva verzija Porodice u 18:00 | T46 jezgro u 13:00 (`rulePackVersion`, `getCities`, `getMethods`), T46 keš u 18:00 |
| Čet | T45 završetak + T46 D dio: verzija paketa i liste iz podataka (9–11), OTA `preview` + provjera na iPhoneu (11:30–13), screenshoti za landing (13:00), OTA `production` poslije Andrejevog OK (13:30), provjera na TestFlight 1.1.0, ispravke, T42 ako ostane vremena (14–18) | ⚡ `preview` u 11:30, screenshoti u 13:00, ⚡ `production` u 13:30 | ⚡ „prod spreman” u 10:30, ⚡ OK sa Androida u 13:30 |
| Pet | ispravke ili T42 ako ostane vremena (9–11), Maestro 09 sa novim koracima + iPhone kolona QA-LOG-a (11–13), **zamrzavanje 13:00**, D blok i „Now” u PROGRESS, proba demoa (15–17) | druga OTA objava u 11:30 samo ako ima šta i oba provjerite do 13:00; Maestro i QA-LOG u 13:00 | SPEC 1.2 u 13:00 |

⚡ = spoji odmah, ne čekaj termin, jer Andrej čeka na to.

## Otvorena odluka: porodični kod

Rekao si da nisi siguran da je snimak dovoljan, pa ovo **nije odlučeno**. Odlučujete na dogovoru u utorak u 9:00, a
najkasnije do 17:00, kad počinje Andrejev dio T45. Ako hoćete mišljenje mentora, pitanje ide ujutro: „Da li je za
demo dovoljno da kod nosi snimak podešavanja, bez servera, ili član porodice mora da vidi izmjene uživo?”

| | Snimak u kodu (kako je u planu) | Živa veza preko servera |
|---|---|---|
| Šta član vidi | stanje od dana kad je kod poslat; poslije izmjene praksi šalje se novi kod | uvijek trenutno stanje |
| Prekid dijeljenja | primalac ukloni člana; poslati kod se ne može povući | dijeljenje se gasi na serveru |
| Podaci | ništa ne ide na naš server | prakse člana (dakle i vjera) stoje na serveru: novi pristanak, izmjena politike privatnosti i odgovora u prodavnicama |
| Posao | staje u ovu sedmicu, bez servera | tabela ili funkcija, zaštita, testovi i tekstovi: 1–1,5 dan Andrejevog rada, kojeg ove sedmice nema ako T46 ostaje cio |
| Zahtjev US-FS-09 | dijeljenje je izričito i ništa ne ide u analitiku: ispunjeno | ispunjeno uz pristanak |

Šta god odlučite, ekran Porodica je isti, pa ga u srijedu radiš po planu; razlikuje se samo odakle stižu podaci člana
i dvije rečenice na ekranu. Format koda ima verziju (`FS1-`), pa živa veza može doći kasnije kao `FS2-` bez izmjene
ekrana.

## Zajednički ritam
- **09:00** dogovor 10 min: šta je spojeno, šta danas, šta blokira. U utorak i: ko pita kog recenzenta i ko nabavlja
  kalendar Mitropolije za 2026. i 2027. (treba Andreju u četvrtak u 10:30, a tebi pored aplikacije na demou).
- **13:00 i 18:00** spajanje: oba otvorite PR-ove, pregledate jedan drugom (5–10 min), merge, `git pull`. Ti otvoriš
  Andrejeve stvari na iPhoneu, on tvoje na Androidu. Greške u `docs/QA-LOG.md`.
- Kapije: **uto 17:00** odluka o porodičnom kodu; **uto 18:30** T43 i T45 ugovori spojeni; **sri 12:00** oba
  recenzenta imaju listove; **sri 18:00** prva
  verzija Porodice i T46 koraci 1–3; **čet 10:30** „prod spreman”; **čet 11:30** `preview` objava; **čet 13:30**
  `production` objava poslije Andrejevog OK sa Androida; **pet 11:30** posljednja OTA objava, samo ako ima šta i ako
  oba stignete da provjerite do 13:00; **pet 13:00** zamrzavanje; **pet 15:00** proba demoa.
- Ako Porodica nije spojena u četvrtak u 11:00: četvrtkova objava ide bez nje, a ona ide u objavu u petak u 11:30.
  Ako ni tada nije zelena, na demou ostaje T35 (poruka), a u SPEC piše da povezivanje u aplikaciji nije završeno.
- Ispravka pravila poslije četvrtka ne traži tvoju OTA objavu: Andrej upiše novu verziju paketa na server, a telefon
  je preuzme i primijeni pri sljedećem pokretanju.
- Poslije merge-a: `/clear` i novi zadatak u novoj grani. Ti ažuriraš samo D blok u `docs/PROGRESS.md` i „Now” u 18:00.

## Pravila da se ne sudarate
- Diraš samo svoje putanje (lista ispod). Ako ti treba izmjena kod Andreja, Claude će napisati "ZAHTJEV ZA A: ...":
  pošalji mu to, ne mijenjaj sam.
- Ove sedmice nema nativnih izmjena: nijedan zadatak ne smije dodati paket sa nativnim kodom, dozvolu ili config
  plugin, jer sve ide OTA objavom na 1.1.0. `version` ostaje 1.1.0.
- Redoslijed u četvrtak: Andrejeva prod migracija i funkcija, OTA `preview`, provjera na oba telefona, OTA `production`.
- Mali PR-ovi (jedan zadatak). PR bez zelenog CI-ja se ne spaja. Ako `pnpm-lock.yaml` ima konflikt: uzmi verziju iz
  `main`, `pnpm install`, commit.
- Objavu ažuriranja (`eas update`), posebno na kanal `production`, pokrećeš ti ručno u terminalu, nikad Claude.
- Poslije petka 13:00 ništa novo: samo ispravke onoga što demo koristi, i samo ako oba telefona to provjere.

---

# Za Claude Code (D sessions)

You are working with **Danilo (D)** on a **Mac with an iPhone**. He runs the iOS Simulator and the iPhone; Andrej (A)
works in parallel on Windows with an Android phone. Follow CLAUDE.md. This section lists what D owns, what he provides
to A, what he consumes from A, and the prompt for each of his tasks. The human pastes one prompt per session. The demo
is on Tue 15 Dec; the code freeze is Fri 11 Dec at 13:00. There is no native build this week: everything ships by OTA
to the installed 1.1.0, so no task may add a native dependency, a permission or a config plugin.

## D owns (edit only these)
- `apps/mobile/app.config.ts`, `apps/mobile/eas.json`, `apps/mobile/assets/**`, `scripts/icons.mjs`
- `apps/mobile/plugins/**` (config plugins)
- `apps/mobile/src/app/**` **except** `(tabs)/plan.tsx`, `(sheets)/prijava-greske.tsx`, `(sheets)/brisanje.tsx`,
  `(sheets)/kupovina.tsx` (A owns those)
- `apps/mobile/src/components/**`, `src/theme/**`, `src/features/**` except `src/features/plan/**`,
  `src/features/report/**`, `src/features/brisanje/**`, `src/features/dev/sections/notifications.tsx`
- `apps/mobile/src/copy/sr/{index,common,onboarding,nalog,danas,kalendar,tajmer,profil,asistent,dijeljenje}.ts` and
  new area files you add (`porodica.ts` for T45), with their row in `docs/COPY.md`
- `apps/mobile/src/config.ts`, `e2e/**`, `store/screenshots/**`, `docs/OTA.md`, `docs/DECISIONS.md` rows you both
  agreed, D block of `docs/PROGRESS.md`
- After the demo: the widget target and its config plugin (T34, D-33, branch `t/34-widget`)

## D provides to A this week (keep these names stable; A builds on them)
| What | Where | By |
|---|---|---|
| Decision rows in one PR (A's text): reference data from the server with a phone cache; the per-user day override; family linking by a code with a snapshot, no server; Mitropolija calendar as the official source and the reviewers; T30, T33 and the D-33 widget moved after the demo; D-32 approved by the mentors | `docs/DECISIONS.md` | Tue 10:00 |
| T35 merged after A's review of the text (PR #93) | `main` | Tue 10:00 |
| T41 history list on the iPhone against A's `list()` | iPhone | Tue 13:00 |
| T43 "Ispravi dan" sheet on the Kalendar and Danas cards | `src/features/kalendar/**`, `src/features/danas/**` | Wed 13:00 |
| T45 Porodica, first version: my code, add a member, the member's day and week | `src/app/porodica.tsx`, `src/features/porodica/**` | Wed 18:00 |
| OTA update on `preview`, from `main`, `version` 1.1.0 | EAS | ⚡ Thu 11:30 |
| Four iPhone screenshots for the landing page (Danas, Kalendar, Vaktija, Šta da jedem) | to A | Thu 13:00 |
| OTA update on `production`, after A's OK from Android | EAS | ⚡ Thu 13:30 |
| Maestro `09-demo.yaml` with the new steps, green; iPhone column of `docs/QA-LOG.md` | `e2e/**`, `docs/QA-LOG.md` | Fri 13:00 |
The names delivered in the weeks of 23 Nov and 1 Dec stay as they are (`docs/team/DANILO.md`,
`git show 45b1f71:docs/team/DANILO-UPDATED.md`).

## D consumes from A this week (use the mock or fixtures until it is merged)
| What | Signature | Merged by | Until then |
|---|---|---|---|
| IF history (T41) | `fastingSessions.list(limit = 30): FastingSession[]` from `@/db/repo`, newest first, finished fasts only; `FastingSession` unchanged | ⚡ Tue 10:30 | start the list with a local fixture at 10:00 |
| "Vaskrs" (T31) | `dayPlan(n, s).title === "Vaskrs"` on 12.4.2026 and 2.5.2027; nothing to code, the card shows `title` | ⚡ Tue 13:00 | — |
| day override (T43), every practice | from `@fastself/core`: `overrideRows(n, settings): OverrideRow[]`, one row per practice that is on: `{ practice: 'orthodox' \| 'islamic' \| 'if'; computedFast; fast; computedLevel?; level?; canFast; overridden }` (`islamic` covers Ramadan and a voluntary fast; the level fields are on the Orthodox row only). `withDayOverride(settings, n, change \| null)` returns the new `dayOverrides` for `useUpdateSettings()`; `change` is `{ orthodox?: FoodLevel \| null; islamic?: boolean \| null; ifOn?: boolean \| null; reason?: string }` (`orthodox: 'mrsno'` = "ne postim") and `null` resets the day. `plan.overridden: boolean`; `plan.ruleLevel` is the computed Orthodox level; the other plan fields already say what the person does that day, so the cards read them as before | ⚡ Tue 17:00 | local types and fixture rows |
| family (T45) | from `@fastself/core`: `FamilyShare`, `familyShareOf(settings, name)`, `encodeFamilyCode(share): string` (`FS1-…`), `decodeFamilyCode(text): FamilyShare \| null` (bare code or `fastself://porodica?k=` link), `familyDayPlan(n, share): DayPlan`. From `@/hooks`: `useFamily(): { members; add(code): Promise<FamilyMember \| null>; remove(id): void }`, `FamilyMember = { id; name; share; addedAt }`. The form of the code is an open decision; the screen is the same either way | ⚡ Tue 18:30 | — (start Wed 10:30) |
| reference data (T46) | `rulePackVersion(): string`; `getCities(): { id; name; lat; lng }[]`; `getMethods(): { id; name }[]`; `CITIES` keeps its shape; `CityId` and `PrayerMethod` become `string` | ⚡ Wed 13:00 | nothing breaks: `RULE_PACK_VERSION` and `CITIES` stay exported |
| prod | pack rows and `meal-suggest` on prod; "prod spreman" | ⚡ Thu 10:30 | no `preview` publish before it |
| privacy sentences | the two sentences for the app's Privatnost text (public reference data; the family code) | Wed 18:00 | — |
If a signature is missing or wrong when you need it, write "ZAHTJEV ZA A: ..." and continue with a local adapter in
your own feature folder; never edit A's files.

## Tasks and prompts (paste one per session, after `/clear`, on a new branch `t/<id>-<name>`)

### Tue 9:15–10:00, you, not Claude: decisions and T35
One PR in `docs/DECISIONS.md` with A's rows (proposed text in `ANDREJ-UPDATED.md`, "Decision rows for D"; next free
ids after D-33): reference data from the server; the per-user day override for every practice; family linking by a
code, which goes in as **open** until you two decide its form; the official calendar and the reviewers; what moved
after the demo. If you disagree with a row, settle it at the 9:00 sync before pasting it. Add "approved by the
mentors on 7 Dec" to the status of D-32 and "after the demo" to D-33. Merge PR #92 with it. Merge T35 (PR #93) once
A has checked the text.

### T41 IF history, D part (Tue 10:00, ui-builder, Sonnet), merge at 13:00
```
Task T41 (D part). Use the ui-builder subagent. Owner D. Source: US-FS-04 "vidim historiju"; its AC "historija čuva
početak, kraj, raspored". Only edit src/features/tajmer/**, src/copy/sr/tajmer.ts. Under the 7-day chart, a list
"Istorija" from fastingSessions.list(30) (A, merged Tue 10:30): one row per finished fast with the date, start and end
times, the plan (12:12, 14:10, 16:8 or nafila) and the length; reached the goal or stopped early. Empty state text. No
rule logic in the UI; times through core's formatting helpers.
Done when: jest shows three fasts in order with the right plan labels and the empty state; /verify green.
```

### T43 Manual correction of a day, D part (Tue 14:00, ui-builder, Sonnet), merge Wed 13:00
The mentors' answer 4: every user can adjust a day for himself, including the day's rule, and report a wrong day. Your
proposal of 7 Dec is the form: for every practice "postim / ne postim", for the Orthodox one also the level; times
never change. The report exists (your cards open "Prijavi grešku" with the date).
```
Task T43 (D part). Use the ui-builder subagent. Owner D. Source: the update's CalendarOverride (per tradition), the
state "Calendar day: computed / manually overridden", demo step 3 "primjer ručne korekcije", and the mentors' answer
of 7 Dec.
Only edit src/features/kalendar/**, src/features/danas/**, src/app/(sheets)/ispravi-dan.tsx (new), src/app/_layout.tsx
(the sheet's Stack.Screen), src/copy/sr/{kalendar,danas}.ts. On the Kalendar selected-day card and on the Danas card,
for a user with at least one practice on, a button "Ispravi dan" opens a sheet for that date.
The sheet shows one row per entry of overrideRows(n, settings) (A, merged Tue 17:00; until then local types and
fixture rows): the practice name, what the rules give (computedFast, and computedLevel on the Orthodox row) and a
choice "Postim / Ne postim" set from fast. The Orthodox row also has the level (voda, ulje, riba, bez mesa) while
"Postim" is chosen; "Ne postim" is the level mrsno, and switching to "Postim" on a free day starts from
settings.strictness. A row with canFast false cannot be switched to "Postim" and says why in one line.
Below the rows: a short reason (optional, at most 80 characters), "Sačuvaj" and, when the day is corrected, "Vrati
izračunato". Save calls useUpdateSettings with { dayOverrides: withDayOverride(settings, n, change) }; reset passes
null. The sheet says the change is only for this person, stays on the phone and changes no time, and offers "Prijavi
da kalendar nije tačan", which opens the existing report sheet with the date and type pravilo. On an exception day
("Danas ne postim") the rows are disabled and one line says the exception is on. The sheet does not replace
ExceptionCard or the voluntary-day card.
A corrected day shows "Ručno ispravljeno" on both cards and a mark in the month grid (with an accessibilityLabel),
from plan.overridden. No rule logic in the UI: the rows and the patch come from core, the cards read the plan as
before.
Done when: jest shows a row per practice from fixture rows, an Orthodox level change and a Ramadan day switched to
"Ne postim" reach useUpdateSettings through withDayOverride, the reset passes null, a row with canFast false is
locked, and the report link carries the date; /verify green.
```
After A's merge, check on the Simulator: a Ramadan day switched to "Ne postim" shows no iftar card and no Ramadan
window, and the days before and after are unchanged.

### T45 Porodica: family linked in the app (Wed 10:30, ui-builder, Sonnet, plan mode), first version Wed 18:00
The mentors' answer 7: the family connects inside the app, by a code or a link. **Open (your doubt of 7 Dec):** the
plan below has the code carry a snapshot of what the person shares (name, practices, IF plan, strictness, city,
method, Ramadan shift), so there is no server, no account and nothing in analytics, and after a change of practices
the person sends a new code. The other form is a key to the member's data on the server. You decide with A by Tue
17:00 ("Otvorena odluka: porodični kod" above). The screen is the same in both forms, so this task does not wait:
only the notes "a picture of today's settings" and "nothing goes to our server" depend on the decision. A's part
(core, storage, `useFamily`) is merged Tue 18:30.
```
Task T45 (D part). Use the ui-builder subagent. Plan only first. Owner D. Source: US-FS-09: a shared family view;
sharing is explicit; another person's regime never goes to analytics; the mentors' answer of 7 Dec: linking inside
the app by a code or a link.
Only edit src/app/porodica.tsx (new route; fastself://porodica?k=<code> opens it with the param), src/app/_layout.tsx
(its Stack.Screen), src/features/porodica/** (new), src/features/profil/** (one row "Porodica"),
src/copy/sr/porodica.ts (new, merged in src/copy/sr/index.ts), docs/COPY.md (its row). No new dependency.
1. "Moj kod": a name field (1 to 24 characters); a plain list of everything the code holds (ime, prakse, mjera
   posta, IF plan, grad i metod vaktije, pomak Ramazana) and what it never holds (alergije, zdravstveni odgovori,
   izuzeci, ispravke dana, nalog); one line that whoever gets the code can read these; the button "Podijeli kod"
   calls Share.share with one message: a sentence, the code from encodeFamilyCode(familyShareOf(settings, name)) and
   the link fastself://porodica?k=<code>. A note: the code is a picture of today's settings; send a new one after
   changing practices; nothing goes to our server.
2. "Dodaj člana": a field to paste a code or a link and the button "Dodaj", which awaits useFamily().add(code) (it is
   async, so a code backed by the server can come later without a change of the screen); null shows an error text.
   When the screen is opened by a link, the field is pre-filled and the person still confirms with "Dodaj": never
   add silently.
3. Members: name, the date the code was added ("stanje od ...", from addedAt) and today's line from
   familyDayPlan(today, member.share) (level title, Ramadan day, window), reusing the row or card components of Danas
   and Plan. A member opens a detail with today and the next seven days and one line: the view follows the member's
   practices, not his choices for single days (izuzeci, ispravke dana, izabrani dobrovoljni dani, slava are not in
   the code). "Ukloni" with a confirmation. Empty state text.
No rule logic in the UI; everything comes from familyDayPlan. Touch targets 44 pt, accessibilityLabels, Dynamic Type,
Reduce Motion.
Done when: jest shows a member added from a fixture code with the right day line, an invalid code refused, a link
param pre-filled but not added without the tap, and a member removed; /verify green.
```
Wed 18:00: the first version merged (steps 1 to 3 working on the Simulator). Thu 9:00: finish and check the link on
the iPhone from Notes and from Viber (a custom-scheme link is not always tappable in chat apps, which is why the code
itself is in the message). Thu 11:00 is the last merge for Thursday's update.

### T46 Reference data, D part (Thu 9:30, ui-builder, Sonnet), merge at 11:00
A's T46 makes the app read the rule packs, the cities and the prayer methods from the server, with a cache on the
phone. Nothing breaks without this task, but the screens would show the bundled version and fixed lists.
```
Task T46 (D part). Use the ui-builder subagent. Owner D. Source: the mentors' answers 1 and 2 of 7 Dec. Only edit
src/features/danas/DayContent.tsx, src/features/profil/**, src/app/(onboarding)/dozvole.tsx,
src/copy/sr/{profil,danas}.ts. The "why" caption on Danas and the Profil footer show rulePackVersion() instead of
RULE_PACK_VERSION. The city lists (onboarding and Vaktija) and the method list read getCities() and getMethods(); a
method keeps its description from copy when its id is known and shows only its name otherwise. The app's Privatnost
text (the privatnost.* keys in src/copy/sr/profil.ts) gains the two sentences A sent. Done when: jest shows a twelfth
city and a fifth method from a fixture appear in the lists; /verify green.
```

### Thu 11:30–18:00, you in the terminal, not Claude: the OTA
1. After A's "prod spreman" (10:30): `eas update` on `preview` from `main` (`docs/OTA.md` §3). Force-close and reopen
   twice; the Profil footer shows the new update id and the pack version from the server. Check on the iPhone: Kalendar
   12.4.2026 says "Vaskrs"; Tajmer history; "Ispravi dan" corrects and resets a day for each practice you have on;
   Porodica: A's code added on your phone shows his day, yours on his; Vaktija lists; airplane mode changes nothing.
   A checks Android by 13:30.
2. 13:00: the four screenshots to A for the landing page.
3. 13:30, after A's OK: `eas update` on `production` (`docs/OTA.md` §7). Check on the TestFlight 1.1.0 (2) build.
4. 14:00–18:00: fixes from both checks; T42 only if nothing is open.

### T42 Own ingredients for the AI (Thu afternoon or Fri 9:00, ui-builder, Sonnet), only if time is left
Only if everything above is live and there is time left; otherwise after the demo. The function already accepts up to
12 free ingredient words of 30 characters (`meal-suggest` schema), so there is no A part. Typed ingredients steer the
suggestion; every recipe is still validated on the server and on the device, and the screen must not promise more.
```
Task T42. Use the ui-builder subagent. Owner D. Source: US-FS-06 "uz aktivna pravila i (opciono) sastojke"; the
update's screen "AI obroci: unos sastojaka (opciono)". Only edit src/features/asistent/**, src/copy/sr/asistent.ts.
Next to the pantry chips, a text field "Dodaj namirnicu": a word becomes a chip, lowercase, letters, spaces and hyphens
only, max 30 characters, at most 12 chosen in all; removable. The chosen words go into suggestMeals ingredients as
today. Dynamic Type and 44 pt targets.
Done when: jest shows a typed word becomes a chip and is sent, and the 13th is refused; /verify green.
```
If it is ready by Fri 11:30 and both phones can check it by 13:00, it goes into the last OTA; otherwise after the demo.

### T32 Demo flow and iPhone checks, D part (Fri 11:00, main + test-runner, Sonnet), merge at 13:00
```
Task T32 (D part), version 1.2. Owner D. Only edit e2e/maestro/09-demo.yaml and docs/QA-LOG.md. Add to the demo flow:
Kalendar on 12.4.2026 says "Vaskrs"; Tajmer shows "Istorija"; "Ispravi dan" changes a voda day to ulje and the card
says "Ručno ispravljeno"; in the Ramadan step, "Ispravi dan" switches a Ramadan day to "Ne postim" and back (the
update's "primjer ručne korekcije"); Porodica adds a member from a fixed test code and shows his day. Do not run
maestro yourself; give me the command.
Done when: I paste a green run.
```
Then the iPhone column of the device matrix in `docs/QA-LOG.md` (A filled Android on Thursday), the D block and "Now"
in PROGRESS.md, and the rehearsal at 15:00 on the iPhone: the six demo steps from SPEC §11 with the Mitropolija
calendar next to the phone for step 2, then the history list, a corrected day, the family view, and a pack version A
changes on the server and the phone picks up.

## After the demo (decided 7 Dec; prompts in `git show 45b1f71:docs/team/DANILO-UPDATED.md` where they existed)
- **T34 Widget** (D-33, `expo-widgets`, iOS first, App Group from Pavle, build 1.2.0). The branch `t/34-widget` stays.
- **T30 reviewed label** after A's library: the review is read with `reviewOf(recipe.id)`, never from new recipe
  fields (the installed apps parse AI recipes with a strict schema).
- **T33 Catholic calendar, D part**: the card in Prakse and the texts, after A's core.
- **T45 live family link** through the server, if the decision of 8 Dec keeps the snapshot for the demo.
- Mark Hijri dates past the known month starts (29 Nov 2027) as approximate; A publishes the months of 1449 as a new
  pack version when the source has them.
- T36 English, QA-001 exact alarms, T42 if it did not fit.
