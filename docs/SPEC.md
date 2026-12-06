# fastself.ai: specifikacija projekta

Verzija 1.1, 4. decembar 2026. Tim: Danilo i Andrej. Stanje koda: glavna grana na dan 4.12.2026.

## 1. Uvod

**Svrha dokumenta.** Sažetak interne dokumentacije: šta fastself.ai radi, kako je građen, kako se provjerava i šta je ostalo. Verzija 1.1 unosi dopunu zadatka od 30.11.2026. („Projekat 3: fastself.ai, definicija scope-a za tim”): odjeljak 3 povezuje korisničke priče US-FS-01 do US-FS-11 sa zahtjevima, odjeljci 6 do 8 preciziraju model, API i ekrane, a odjeljak 11 daje listu za predaju, demo i otvorena pitanja.

**Proizvod.** fastself.ai je pratilac posta za Crnu Goru: pravoslavni post (julijanski kalendar), Ramazan i dobrovoljni islamski postovi, povremeni post (IF), i svaka njihova kombinacija. Za svaki dan odgovara na dva pitanja: šta smijem da jedem i kada. Kad važi više pravila, vremenski prozori se sijeku, a za hranu važi najstrože pravilo. Dopuna zadatka čini AI prijedlog jela dijelom osnovnog toka; katolički kalendar, dijeljeni pregled, vidžeti i pregledana biblioteka recepata dolaze poslije.

**Verzije.** Jedan kod (Expo) za iOS i Android.

- **1.0.0, objavljena.** Predata na App Store pregled 28.11.2026. i čeka odobrenje; na Google Playu je u zatvorenom testu. Ima uvodni tok, Danas, Kalendar, Plan, Tajmer, Profil, podsjetnike, opcioni nalog sa **emailom i lozinkom**, sinhronizaciju uz pristanak, izvoz, brisanje naloga i prijavu greške. **Nema AI funkcija** (ekran „Šta da jedem” je sakriven) i nema prijave preko Applea ni Googlea.
- **1.1.0, izrađena, u provjeri.** Osnovni tok iz dopune: sigurnosni korak koji se ne može zaobići, „Šta da jedem” sa AI prijedlogom, prijava preko Googlea i (na iPhoneu) Applea, hrana na kartici dana u Kalendaru, ažuriranja preko mreže (OTA). Od 4.12. radi na produkcijskoj pozadini. Android verzija (1.1.0, kod 4) je na Google Playu u internom testu; nova Android izdanja idu u interni test. iOS verzija 1.1.0 (2) je na TestFlightu, a TestFlight pregled za mentorku je predat i čeka Apple. App Store pregled verzije 1.1.0 zavisi od ishoda pregleda verzije 1.0.0.

**Načela.** Podaci su prvo na telefonu, a nalog je opcion. Pravila posta su podaci sa verzijom i izvorima, ne kod. AI dobija samo anonimni upit, uz pristanak, i svaki recept se provjerava dva puta. Nema analitike ni praćenja. Aplikacija nije medicinska i to kaže.

**Pojmovi.** *Nivo posta*: voda (najstrože), ulje, riba, bez mesa, mrsno. *Mjera posta*: najstroži nivo koji korisnik drži. *Vaktija*: dnevna vremena namaza; za post su bitni zora i akšam. *Nafila*: dobrovoljni islamski post, aplikacija ga samo predlaže.

## 2. Zainteresovane strane

- **Korisnici** u Crnoj Gori koji drže jedan ili više ovih postova. Mlađi od 18 prate vjerski kalendar, ali ne IF.
- **Tim:** Danilo (Mac, iPhone): dizajn, ekrani, iOS, E2E, TestFlight, OTA. Andrej (Windows, Android): jezgro pravila, lokalna baza, Supabase, AI, prijava, obavještenja, sinhronizacija, ekran Plan, pravni i prodajni tekstovi.
- **Mentori:** poslali dopunu 30.11, dobijaju ovaj dokument i demo.
- **Recenzent tabela pravila:** dopuna traži ljudski pregled pravila i recepata prije izdavanja. Nije imenovan.
- **Apple i Google Play:** brisanje naloga u aplikaciji, Sign in with Apple uz Google prijavu, tačne oznake privatnosti i Data safety.
- **Spoljni servisi:** Supabase (EU, Frankfurt), Cloudflare Workers AI, Google i Apple (prijava), Expo EAS (izrada i OTA).
- **Izvori pravila:** svetosavlje.org i crkveni kalendar, vaktija Islamske zajednice u Crnoj Gori (IZ CG), kalendar Diyaneta za hidžretske mjesece.

## 3. Funkcionalni zahtjevi

„Gdje”: **1.0** objavljeno, **1.1** na glavnoj grani, **faza 2** čeka odgovore iz odjeljka 11, **ne** nije urađeno.

| ID | Zahtjev | Gdje |
|---|--------------------------|---|
| F-01 | Uvodni tok u pet koraka; završava se bez naloga i bez dozvola. Sigurnosni korak se ne može zaobići. | 1.0; zaštita 1.1 |
| F-02 | Prakse (bar jedna); uz pravoslavni post mjera posta i krsna slava. | 1.0 |
| F-03 | Alergije (14 sa EU liste), sopstvene riječi, vegetarijanska, veganska ili halal ishrana. | 1.0 |
| F-04 | Sigurnosna pitanja ostaju na telefonu; mlađima od 18 IF je isključen. | 1.0 |
| F-05 | Pravilo dana iz perioda, dana u sedmici i praznika; najstrože pobjeđuje. | 1.0 |
| F-06 | Prozor: Ramazan i nafila od zore do akšama; IF jelo do 20:00; prozori se sijeku. | 1.0 |
| F-07 | Danas: brojčanik sa odbrojavanjem, „Danas na tanjiru”, „Zašto”, kartice. | 1.0 |
| F-08 | Izuzetak „Danas ne mogu da postim”, dani za naknadu, mjesečeva mijena. | 1.0 |
| F-09 | Kalendar: nivo po danu; izabrani dan sa datumima, razlozima i hranom. | 1.0; hrana 1.1 |
| F-10 | Plan za 7 ili 30 dana sa statistikom. | 1.0 |
| F-11 | AI jelovnik za 7 dana i spisak za kupovinu. | ne |
| F-12 | IF tajmer, obavještenje na kraju, zadnjih 7 dana. | 1.0 |
| F-13 | Naši recepti: samo oni koji prolaze provjeru za dan i alergije; bez interneta. | 1.1 |
| F-14 | AI prijedlog: tri jela, poslije pristanka, provjera na serveru i na uređaju. | 1.1 |
| F-15 | Vaktija: 11 gradova, metod, korekcija zore i akšama, hidžretski pomak ±1 dan. | 1.0 |
| F-16 | Lokalni podsjetnici: veče prije posta, sehur, iftar, IF. | 1.0 |
| F-17 | Opcioni nalog: email i lozinka; Google; Apple samo na iOS-u. Sinhronizacija uz pristanak. | email 1.0; ostalo 1.1 |
| F-18 | Izvoz u JSON; brisanje naloga briše server i opoziva Apple token. | 1.0 |
| F-19 | Prijava greške i bez naloga; ekran Privatnost. | 1.0 |
| F-20 | OTA ažuriranja za izmjene bez nativnog koda. | 1.1 |
| F-21 | Katolički kalendar posta, pravila u paketu sa izvorom. | faza 2 |
| F-22 | Dijeljeni porodični pregled, samo uz izričito dijeljenje. | faza 2 |
| F-23 | Vidžet: današnje pravilo ili tajmer. | faza 2 |
| F-24 | Biblioteka recepata sa ljudskim pregledom; AI vezan za nju. | faza 2 |

Kasnije, van dopune: Live Activity, iPad, udaljeno ažuriranje paketa pravila, engleski interfejs.

**Korisničke priče iz dopune.**

| Priča | Zahtjevi | Stanje 4.12.2026. |
|---|---|---------|
| US-FS-01 Uvodni tok i sigurnosni ekran | F-01, F-02, F-04 | Urađeno. U 1.0 se sigurnosni korak mogao preskočiti preko „Već imam nalog”; od 1.1 ne može. IF samo 12:12, 14:10, 16:8; bez praćenja težine. |
| US-FS-02 Pravoslavni kalendar | F-05, F-09, F-10 | Urađeno i testirano. Poređenje sa zvaničnim kalendarom predstoji. Vaskrs nema naziv na kartici dana. |
| US-FS-03 Ramazan | F-06, F-15 | Urađeno. Vremena za najbliži od 11 gradova; koordinate se ne čuvaju. |
| US-FS-04 Povremeni post | F-12 | Urađeno. Post preživljava gašenje aplikacije. Istorija je grafikon 7 dana. |
| US-FS-05 Obavještenja | F-16 | Urađeno, lokalna. Provjera na Androidu 4. i 5.12: podsjetnici stižu kad je aplikacija zatvorena i poslije restarta telefona; obavještenje o kraju IF posta poslije restarta telefona stiglo je tek kad je aplikacija otvorena, 3 h kasnije (QA-001, otvoreno). Na iPhoneu 6.12 isto obavještenje poslije restarta stiže bez otvaranja aplikacije, pa je QA-001 samo na Androidu. |
| US-FS-06 AI asistent | F-13, F-14 | Urađeno u 1.1. Razvojni server: dan na vodi dao je tri recepta bez ulja za 8,4 s; čorba od pasulja odbijena kad su mahunarke zabranjene. Produkcija 4.12.: tri AI recepta, bez odbijenih; AI prijedlog radi na iPhoneu (TestFlight) i na Androidu (Google Play, interni test). |
| US-FS-07 Privatnost | F-17 do F-19 | Urađeno. Bez naloga sve ostaje na telefonu; sa nalogom i pristankom podaci idu na server u EU. AI ne dobija praksu. Brisanje naloga provjereno 4.12. na produkciji na oba telefona; opoziv Apple prijave vratio je status 200. |
| US-FS-08 Katolički kalendar | F-21 | Nije započeto: čekaju se pravila i izvor. |
| US-FS-09 Dijeljeni pregled | F-22 | Nije započeto: oblik nije dogovoren. |
| US-FS-10 Vidžeti, rad bez mreže | F-23 | Rad bez mreže urađen; vidžet nije. |
| US-FS-11 Biblioteka recepata | F-24 | 18 recepata u jezgru, bez podataka o pregledu. AI piše nove recepte koji prolaze provjeru. |

**Pravila domena, ukratko.** Pravoslavni Vaskrs se računa julijanskim obračunom plus 13 dana. Četiri višednevna posta (Božićni, Veliki, Petrovski, Gospojinski) imaju nivo po danu u sedmici; van njih poste se srijeda i petak, a sedmice bez posta su mrsne. Na veće praznike u postu dozvoljena je riba. Hidžretski datumi dolaze iz kalendara Diyaneta za Crnu Goru, a vremena namaza računaju se na telefonu po uglovima IZ CG. Nivo posta zabranjuje kategorije hrane (voda: meso, mliječno, jaja, riba, ulje, vino, rakovi, mekušci; ulje: meso, mliječno, jaja, riba; riba: meso, mliječno, jaja; bez mesa: meso), a na to se dodaju ishrana i alergije. Pun opis je u `docs/DOMAIN.md`.

## 4. Nefunkcionalni zahtjevi

- **Privatnost:** na server ide samo ono za šta je dat pristanak, i samo uz nalog. Sigurnosni odgovori, razlozi izuzetaka i koordinate ne idu nikad. Podaci su u EU.
- **AI:** dobija samo zabranjene kategorije, riječi koje se izbjegavaju, obrok, namirnice i jezik. Nikad ime, email, identifikator korisnika, praksu, vjeru ni lokaciju.
- **Bezbjednost:** RLS na svim tabelama. Ključevi postoje samo u tajnama edge funkcija; u aplikaciji i gitu nema tajni. AI: 20 poziva dnevno po instalaciji, 60 po IP adresi.
- **Tačnost:** pravila i Vaskrs za 2026. i 2027. kao zvanični kalendar; vremena za Podgoricu unutar ±2 min od vaktije IZ CG.
- **Ostalo:** bez mreže radi sve osim AI, prijave i sinhronizacije. Start do ekrana Danas ispod 2 s; AI rok 25 s. Dodirne mete 44 pt, VoiceOver, TalkBack, Dynamic Type, Reduce Motion. Crnogorski, ijekavica; datumi u zoni Europe/Podgorica. OTA nosi samo JavaScript; nativna izmjena ide kroz prodavnicu.

| Zahtjev iz dopune | Stanje 4.12. |
|------|---------|
| Unit testovi kalendara za 10+ godina | Urađeno: Vaskrs 2020–2040, granice postova 2026–2036 |
| Rubni slučajevi: ljetnje vrijeme, prelaz godine, preklapanje postova, sedmice bez posta | Urađeno |
| Build i demo na pravom telefonu | Android svakodnevno, 1.1.0 iz Google Play internog testa; iPhone: TestFlight 1.1.0 (2) provjeren 4.12. |
| Tabele pravila kao podaci | Djelimično: zabranjene kategorije po nivou i pravila nafile su još u kodu; prelaze u pakete kasnije, uz dogovor sa Danilom i mentorima, jer izmjena jezgra traži novo izdanje funkcije na produkciji |
| Ključ LLM-a samo na serveru; praksa ne ide u analitiku | Urađeno |

## 5. Arhitektura

```
Telefon (iOS ili Android; Expo, React Native)
  |- Ekrani (Expo Router)
  |- Jezgro, packages/core: pravila, kalendari, vaktija,
  |    plan dana, provjera recepata, plan podsjetnika
  |- SQLite: izvor istine i red za slanje
  |- Lokalna obavještenja
  |  HTTPS, samo kroz lib/api.ts i lib/supabase.ts
  v
Supabase (EU): Auth (email, Google, Apple), Postgres sa RLS,
  Edge funkcije (Deno) --> Cloudflare Workers AI, Apple
Expo EAS Update --> JavaScript za kanale preview i production
```

Jezgro je jedini izvor istine za pravila i provjeru recepata; dio jezgra se pakuje u edge funkcije, pa server i telefon provjeravaju istim kodom. Upis ide na server samo ako je korisnik prijavljen i dao pristanak. Obavještenja su lokalna; push servera nema.

## 6. Model podataka

| Podatak | Telefon | Server | Ide na server |
|-------|------|------|-----|
| Grad, metod vaktije, korekcije | `kv` | `profiles` | uz pristanak |
| Prakse, mjera, slava, IF plan | `practices` | `user_practices` | uz pristanak |
| Alergije, ishrana | `allergies` | `user_allergies` | uz pristanak |
| IF postovi | `fasting_sessions` | `fasting_sessions` | uz pristanak |
| Oznake dana | `day_marks` | `day_marks` | uz pristanak, bez razloga |
| Sigurnosni odgovori i prihvatanje | `safety`, `kv` | nema | nikad |
| Pristanci | `kv` | `consents` | samo dodavanje |
| Prijave grešaka | nema | `reports` | upis, bez čitanja |
| Apple tokeni, brojač AI poziva | nema | privatna šema | nedostupno aplikaciji |

Brisanje naloga kaskadno briše sve redove korisnika. Sinhronizacija: pri prijavi, pri povratku u aplikaciju i 5 s poslije izmjene; pobjeđuje posljednji upis.

| Entitet iz dopune | Kod nas | Razlika |
|------|---------|---------|
| UserPrefs | `kv`, `practices`, `allergies`, `safety` | Više praksi odjednom; nema izbora jezika |
| FastingRuleTable | paketi `orthodox.v0.1.json`, `islamic.v0.1.json` | Dio pravila je još u kodu |
| CalendarOverride | hidžretski pomak, korekcije vaktije, `day_marks` | Nivo dana se ne mijenja ručno |
| ComputedDay | računa ga jezgro pri čitanju | Ne čuva se |
| IfSchedule, IfSession | `practices`, `fasting_sessions` | Jelo do 20:00; „završen” se izvodi iz trajanja |
| NotificationJob | red operativnog sistema | Nema tabele |
| MealSuggestion | ne čuva se | — |
| Recipe | `recipes.sr.json` u jezgru | Nema podataka o pregledu |

## 7. API

| Tačka | Ko zove | Šta radi | Stanje |
|-----|-----|---------|---|
| `POST meal-suggest` | poslije AI pristanka | Tri recepta, provjerena na serveru | produkcija (4.12.) |
| `POST meal-plan` | isto | Jelovnik za 7 dana | nije urađeno |
| `POST apple-token` | prijavljen korisnik | Čuva Apple token | produkcija (4.12.) |
| `POST delete-account` | prijavljen korisnik | Opoziva Apple token, briše korisnika | produkcija |
| `GET health`, upis u `reports` | svako | Dostupnost; prijava greške | produkcija |
| Supabase Auth | aplikacija | Email i lozinka; Google; Apple | produkcija; Google i Apple uključeni 4.12. |

Tačka `POST /api/ai/meal-suggest` iz dopune je naša funkcija `meal-suggest`. Umjesto skupa pravila šalju se samo zabranjene kategorije, da praksa ne napusti telefon. Zahtjev: `{ forbidden, avoid, meal, ingredients, locale, device, rulePackVersion }`; nepoznata polja se odbijaju. Odgovor: `{ recipes, rejected, fallback, provider }`. Ako nijedan recept ne prođe ni u drugom pokušaju, vraćaju se ugrađeni.

**AI provajder:** samo Cloudflare Workers AI (`@cf/meta/llama-3.3-70b-instruct-fp8-fast`, JSON šema), odluka D-32. Dopuna navodi Claude API; interfejs provajdera ostaje, pa je zamjena moguća uz novi tekst pristanka i politike privatnosti.

## 8. Korisnički interfejs

Vizuelni jezik „Nebeski sat”: nebo koje prati doba dana i staklene kartice; fontovi Bodoni Moda i Hanken Grotesk. Pet tabova: Danas, Kalendar, Plan, Tajmer, Profil. Ekrani preko tabova: Prakse, Alergije, Vaktija, Privatnost, Uslovi, Nalog, Šta da jedem (1.1). Donji listovi: prijava greške sa ocjenom, AI pristanak (1.1), brisanje, izuzetak, kupovina.

**Ekrani iz dopune.** Onboarding je uvodni tok, Home je Danas, pravoslavni kalendar je Kalendar sa karticom dana (šta se smije, a šta ne). Ramazan je na Danas, Kalendaru, Planu i ekranu Vaktija. IF je Tajmer, AI obroci su „Šta da jedem”, podešavanja su Profil (bez izbora jezika).

**Platforme.** iOS ima nativne tabove sa Liquid Glass izgledom, Android Material tabove i poluprovidnu boju umjesto stakla. Sign in with Apple je samo na iOS-u, Google na obje.

## 9. Tehnologije

Expo SDK 58 (New Architecture), React Native, TypeScript strict, Expo Router, Reanimated 4, expo-sqlite, expo-notifications, expo-updates, Google Sign-In, zustand, zod. Jezgro je čist TypeScript sa zavisnostima adhan i zod. Pozadina: Supabase (Postgres, RLS, Auth, Deno edge funkcije, eu-central-1). AI: Cloudflare Workers AI. Isporuka: pnpm, Node 22+, GitHub Actions, EAS Build i EAS Update, TestFlight, Google Play.

## 10. Testiranje

| Sloj | Alat | Stanje |
|---|---|-----|
| Jezgro: pravila, Vaskrs, hidžretski datumi, vaktija, provjera recepata | Vitest | 474 testa prolaze (3.12.) |
| Aplikacija: ekrani, baza, sinhronizacija, prijava, obavještenja | Jest, RNTL | 1271 test prolazi (3.12.) |
| Baza: šema, RLS, pristanci, kaskadno brisanje | pgTAP | 211 testova, zadnje pokretanje 28.11. |
| Edge funkcije: ulaz, ograničenja, odbijanje recepata | deno test | 69 testova prolazi (3.12.) |
| E2E na iOS Simulatoru | Maestro | 9 tokova; 4.12. na Simulatoru prolaze tok za demo, 01 i 04; 02 staje na slanju prijave, 06 nije pokrenut |
| Uređaji, tačnost | ručno | matrica uređaja 4. i 5.12; vaktija provjerena 23.11. |

Greška koja blokira izdavanje: pad aplikacije, gubitak podataka, pogrešno pravilo ili vrijeme, alergen prikazan kao dozvoljen.

## 11. Plan i predaja

Od 1. do 4.12. spojeni su sigurnosni korak, AI prijedlog, Google i Apple prijava, hrana u Kalendaru i podešavanje OTA, a 4.12. je pozadina prebačena na produkciju i verzija 1.1.0 provjerena na oba telefona. Predstoje: prva OTA objava na kanalu `production`, provjere iz Google Play builda i matrica uređaja (4. i 5.12), tabele pravila kao podaci (uz dogovor sa Danilom i mentorima, jer traže novo izdanje funkcije na produkciji). Poslije, kad stignu odgovori: biblioteka recepata, katolički kalendar, vidžet, dijeljeni pregled.

**Lista za predaju iz dopune.**

| Stavka | Stanje 4.12. |
|---------|---------|
| Aplikacija radi na pravom telefonu | Android svakodnevno; 1.1.0 (4) iz Google Play internog testa provjerena 4.12. na produkciji (prijava, AI, brisanje naloga). iPhone: TestFlight 1.1.0 (2) provjeren 4.12. na produkciji (AI, Apple prijava, brisanje naloga) |
| Pravoslavna pravila i Vaskrs 2026. i 2027. prema zvaničnom kalendaru | Testovi prolaze (Vaskrs 12.4.2026. i 2.5.2027). Ljudsko poređenje čeka izbor kalendara i recenzenta |
| Ramazanska vremena za Podgoricu | Unutar ±1 min od vaktije IZ CG za svih 30 dana novembra 2026. |
| IF tajmer sa obavještenjem | Urađeno; na Androidu poslije restarta telefona obavještenje o kraju posta čeka dok se aplikacija ne otvori (QA-001) |
| AI vraća usklađen obrok za dan posta | Urađeno u 1.1; provjereno na produkciji 4.12. na oba telefona |
| Sigurnosni ekran i napomene | Urađeno |
| Unit testovi kalendara; specifikacija, README, repozitorijum | 474 testa u jezgru; ovaj dokument; README |
| Zatim: katolički, dijeljeni pregled, vidžeti i rad bez mreže, biblioteka | Rad bez mreže urađen; ostalo čeka odgovore |

**Demo.**

| Korak | Šta pokazujemo | Spremno |
|---|----------|------|
| 1. Uvodni tok i sigurnosni ekran | Prakse, sigurnosna pitanja, napomena da nije medicinska | da |
| 2. Pravoslavni post, Vaskrs ove i sljedeće godine | Danas; Kalendar na 12.4.2026. i 2.5.2027. | da, ali kartica tih dana ne nosi naziv „Vaskrs”; zvanični kalendar nije u rukama |
| 3. Ramazan: Podgorica, metod, korekcija | Ekran Vaktija | da |
| 4. IF: početak i obavještenje | Tajmer i zakazani podsjetnik | da |
| 5. AI: usklađen obrok, a obrok koji krši pravilo se ne prihvata | Dan na vodi: recept sa uljem odbijen sa razlogom | da; AI na produkciji provjeren 4.12. |
| 6. Podaci ostaju na telefonu | Ekran Privatnost; avionski režim | da |

**Otvorena pitanja iz dopune.**

| Pitanje | Odgovor tima 4.12. |
|--------|---------|
| Koji je zvanični pravoslavni kalendar | Otvoreno. Predlog: kalendar Mitropolije crnogorsko-primorske |
| Metod za Podgoricu i viđenje mjeseca | Metod IZ CG; napomena na ekranu Vaktija |
| Katolička pravila i izvor | Otvoreno |
| Ko pregleda tabele pravila | Otvoreno |
| Postoji li nešto na fastself.ai | Aplikacija je nastala u novembru 2026. iz HTML prototipa; vlasništvo nad domenom nije potvrđeno |
| Jezik za demo | Crnogorski |

**Pitanja tima za mentore:** (1) datum demoa i predaje; (2) da li je prihvatljivo računati vaktiju za najbliži od 11 gradova umjesto koordinata; (3) da li je prihvatljiv opcioni nalog sa sinhronizacijom uz pristanak, kad dopuna kaže da podaci ostaju na telefonu; (4) smije li se odbijeni AI prijedlog prikazati sa razlogom; (5) da li je prihvatljiv Cloudflare Workers AI umjesto Claude API-ja.

**Rizici.** Verzija 1.1.0 ide na novi App Store pregled; do tada mentori sa iPhoneom mogu dobiti AI i nove prijave preko TestFlighta, čim Apple odobri predati pregled. Android ne zavisi od toga: 1.1.0 je u internom testu na Google Playu. Tačnost kalendara se ne može potvrditi dok nisu poznati kalendar i recenzent. OTA izmjena stiže svima na kanalu, pa se prvo objavljuje na `preview` i provjerava na oba telefona. Brisanje naloga, pristanci i politika privatnosti se nikad ne odlažu.

## 12. Istorija izmjena

| Verzija | Datum | Autor | Opis |
|--|---|--|---------|
| 1.0 | 25.11.2026. | Andrej | Prva verzija: sažetak dokumentacije i stanje trećeg dana |
| 1.1 | 3.12.2026. | Andrej | Dopuna zadatka: korisničke priče, model i API iz dopune, lista za predaju, demo, otvorena pitanja; sadržaj verzije 1.0.0 |
| 1.1 | 4.12.2026. | Andrej | Stanje na dan 4.12: pozadina na produkciji, 1.1.0 provjerena na oba telefona, Android u internom testu, TestFlight pregled predat, Maestro tok za demo |
