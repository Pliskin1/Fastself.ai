---
title: Politika privatnosti | Privacy policy
---

# Politika privatnosti, fastself.ai

Važi od: 10. decembar 2026
Rukovalac podacima: fastself.ai, Podgorica, Crna Gora.
Kontakt: info@fastselfai.com

fastself.ai prikazuje pravila i vremena pravoslavnog posta, Ramazana, dobrovoljnih postova i isprekidanog posta.
Aplikacija je napravljena tako da radi bez naloga i da podaci ostanu na tvom telefonu.

## 1. Šta ostaje samo na telefonu
- Prakse koje pratiš, mjera posta, krsna slava, alergije i ishrana, grad i podešavanja vaktije.
- Istorija posta i isprekidanog posta, izuzeci i razlozi izuzetaka. Razlozi izuzetaka nikad ne napuštaju telefon.
- Odgovori na sigurnosna pitanja (trudnoća, dijabetes, poremećaj ishrane, maloljetnost). Oni nikad ne napuštaju telefon.
- Nasumični identifikator instalacije, koji ne sadrži ništa o tebi. Šaljemo ga samo uz AI prijedlog jela (tačka 4).
- Članovi porodice koje dodaš kodom (tačka 9).

Bez naloga i bez tvog pristanka ništa od ovoga ne šaljemo na server.

## 2. Lokacija
Ako dozvoliš lokaciju, koristimo je jednom da pronađemo najbliži grad za vaktiju. Koordinate odmah odbacujemo,
ne čuvamo ih i ne šaljemo. Grad možeš izabrati i ručno.

## 3. Nalog i sinhronizacija (opciono)
Nalog praviš emailom i lozinkom, Google nalogom ili, na iPhoneu, prijavom uz Apple. Čuvamo:
- email adresu; kod prijave emailom i lozinku, samo kao kriptografski otisak, koji niko ne može pročitati;
- kod prijave uz Google: Google uz email uvijek šalje i ime i adresu profilne slike. Čuvaju se uz nalog, ali ih
  aplikacija ne koristi i ne prikazuje;
- kod prijave uz Apple: samo email koji Apple pošalje (ako izabereš skrivanje emaila, to je Appleova adresa za
  prosljeđivanje) i Appleov token koji nam treba da pri brisanju naloga opozovemo prijavu. Ime ne tražimo;
- uz tvoj pristanak za svaku grupu posebno: prakse i podešavanja (uključujući grad i vaktiju), alergije i ishranu,
  istoriju posta (sa datumima izuzetaka, bez razloga);
- zapis o datim i povučenim pristancima.

Prijava uz Google i Apple ide preko njihovih servisa i po njihovim pravilima privatnosti. Tvoju lozinku za Google ili
Apple nikad ne dobijamo.

Osnov obrade: izvršenje usluge koju tražiš i tvoj izričit pristanak. Prakse mogu otkriti vjersko uvjerenje, a
alergije zdravstveni podatak, zato ih šaljemo samo uz izričit pristanak, koji povlačiš u Profilu.

Podaci se čuvaju na serverima u Evropskoj uniji (Frankfurt, Njemačka) kod provajdera Supabase. Veza je šifrovana.

## 4. AI prijedlozi jela (opciono)
AI prijedlozi rade samo ako ih uključiš i daš pristanak. Bez pristanka aplikacija nudi samo naše recepte, koji rade
bez interneta. Pristanak povlačiš u Profilu (AI prijedlozi jela).

Kad tražiš prijedlog, naš server šalje AI servisu Cloudflare Workers AI (Cloudflare, Inc.) samo:
- kategorije namirnica koje taj dan ne smiješ (na primjer meso, ulje) i riječi koje si sam upisao da se izbjegavaju;
- obrok i sastojke koje izabereš;
- jezik odgovora.

Ne šaljemo ime, email, identifikator naloga, prakse ni vjeru, lokaciju, sigurnosne odgovore ni razloge izuzetaka.
Svaki prijedlog provjeravamo prema pravilu dana i tvojim alergijama, na serveru i na telefonu. Recept koji ne prođe
provjeru ne prikazujemo. Zahtjev i odgovor ne čuvamo na serveru.

Da bismo ograničili broj prijedloga na 20 dnevno, server od identifikatora instalacije pravi jednosmjerni otisak
(hash), iz kojeg se identifikator ne može vratiti, i broji pozive po danu. Brojače brišemo poslije 30 dana. IP adresu
koristimo samo privremeno, za ograničenje broja zahtjeva. Ni otisak ni brojač nisu vezani za nalog.

Osnov obrade: tvoj pristanak.

## 5. Prijave grešaka i ocjene
Kad pošalješ prijavu ili ocjenu, šaljemo ono što napišeš ili izabereš, datum, vrstu, dio aplikacije na koji se odnosi
(na primjer recept) i verziju aplikacije i pravila. Uz prijavu ne šaljemo ime, email, identifikator naloga, prakse,
lokaciju ni sigurnosne odgovore. Prijava i ocjena nikad nisu vezane za nalog. Čuvamo ih najviše 12 mjeseci.

## 6. Podsjetnici
Podsjetnici su lokalni: pravi ih telefon, bez našeg servera i bez push tokena.

## 7. Ažuriranja aplikacije
Ispravke koje ne traže novu verziju u prodavnici aplikacija preuzimamo preko servisa Expo (650 Industries, Inc.). Pri
provjeri ispravke telefon šalje operativni sistem, verziju aplikacije, kanal izdanja, identifikator našeg projekta i
nasumični identifikator koji Expo pravi na telefonu. Ništa od toga nije vezano za tvoj nalog niti otkriva ko si.

## 8. Podaci o postu sa servera
Aplikacija sa našeg servera preuzima javne podatke: pravila posta, listu gradova, metode računanja vaktije i vremena
namaza. Tako ispravka pravila stiže bez nove verzije aplikacije. Telefon to provjerava kad otvoriš aplikaciju, najviše
jednom dnevno, i kad nemaš nalog. Zahtjev je isti za svakog korisnika i ne sadrži ništa o tebi: ni nalog, ni
identifikator instalacije, ni tvoja podešavanja. Kao svaka veza sa internetom, otkriva IP adresu telefona; ne
koristimo je da te prepoznamo. Preuzete podatke aplikacija čuva na telefonu i koristi ih i bez interneta.

## 9. Porodica
Kod za porodicu praviš na telefonu i šalješ ga sam, preko aplikacije koju izabereš (na primjer poruka). Kod sadrži
ime koje upišeš, prakse koje pratiš (iz njih se vidi tvoja vjera), mjeru posta, plan isprekidanog posta, grad, metod
vaktije i pomak početka Ramazana. Kod ne sadrži alergije, ishranu i riječi koje izbjegavaš, odgovore o zdravlju i
godinama, izuzetke, ispravke dana, izabrane dobrovoljne dane, slavu ni nalog.

Ko god dobije kod može pročitati sve što kod sadrži i proslijediti ga dalje. Poslati kod se ne može povući. Kod nikad
ne prolazi kroz naš server: ne dobijamo ga i ne čuvamo. Kodove koje drugi pošalju tebi aplikacija čuva samo na
telefonu. Ne šalje ih na server, ne izvozi ih uz tvoje podatke i briše ih kad obrišeš podatke sa telefona.

## 10. Ko još obrađuje podatke
| Ko | Zašto | Gdje |
|---|---|---|
| Supabase Inc. | baza, prijava i serverske funkcije | EU (Frankfurt) |
| Cloudflare, Inc. | AI prijedlozi jela, samo uz tvoj pristanak (tačka 4) | mreža Cloudflare, i van EU |
| 650 Industries, Inc. (Expo) | ažuriranja aplikacije (tačka 7) | SAD |

Google i Apple obrađuju prijavu kad je izabereš, kao samostalni rukovaoci, po svojim pravilima privatnosti.

Za prenos van EU koristimo standardne ugovorne klauzule koje nude ovi provajderi. Ne prodajemo podatke, ne
prikazujemo reklame i ne pratimo te između aplikacija.

## 11. Koliko dugo čuvamo podatke
Podatke naloga čuvamo dok ga ne obrišeš. Brisanjem naloga u aplikaciji (Profil → Obriši nalog) brišemo sve podatke sa
servera i, ako si se prijavio uz Apple, opozivamo tu prijavu kod Applea. Nalog možeš obrisati i bez aplikacije, preko
stranice Podrška. Brojače AI prijedloga brišemo poslije 30 dana, a prijave grešaka i ocjene poslije najviše 12
mjeseci. Podaci na telefonu se brišu kad ih obrišeš u Profilu ili kad ukloniš aplikaciju.

## 12. Tvoja prava
Imaš pravo na pristup, ispravku, brisanje, prenosivost (Profil → Izvezi moje podatke), ograničenje obrade i povlačenje
pristanka u bilo kom trenutku. Piši na info@fastselfai.com. Odgovaramo u roku od 30 dana. Pritužbu možeš podnijeti
Agenciji za zaštitu ličnih podataka i slobodan pristup informacijama Crne Gore, ili nadzornom organu u zemlji EU u
kojoj živiš.

## 13. Djeca
Za mlađe od 18 godina isprekidani post je isključen. Nalog nije namijenjen djeci mlađoj od 16 godina bez saglasnosti
roditelja.

## 14. Zdravlje
fastself.ai nije medicinska aplikacija i ne daje medicinske savjete. AI prijedlozi jela nisu savjet o ishrani ni
zdravlju. Ako imaš zdravstveno stanje, posavjetuj se sa ljekarom prije posta.

## 15. Izmjene
O bitnim izmjenama obavještavamo u aplikaciji. Datum na vrhu pokazuje posljednju izmjenu.

---

# Privacy policy, fastself.ai (English)

Effective: 10 December 2026. Controller: fastself.ai, Podgorica, Montenegro. Contact: info@fastselfai.com.

fastself.ai shows the rules and times of Orthodox fasting, Ramadan, voluntary Islamic fasts and intermittent fasting.
It works without an account and keeps data on your phone.

1. **On the phone only:** practices, fasting strictness, patron saint day, allergies and diet, city and prayer time
   settings, fasting history, exceptions and their reasons, safety answers (pregnancy, diabetes, eating disorder,
   under 18), a random install id and the family members you add by code (point 9). Safety answers and exception
   reasons never leave the device. The install id is sent only with an AI meal suggestion (point 4). Without an
   account and your consent, none of this is sent to a server.
2. **Location:** used once, if you allow it, to find the nearest city. Coordinates are discarded and never sent.
3. **Optional account and sync:** you sign in with email and password, with a Google account or, on iPhone, with
   Sign in with Apple. We store your email address; for email sign-in the password, only as a cryptographic hash; for
   Google, the name and profile picture address that Google always sends with the email (stored with the account,
   never used or shown by the app); for Apple, only the email Apple sends (a relay address if you hide your email)
   and Apple's token, which we need to revoke the sign-in when you delete the account. We never receive your Google
   or Apple password. With your consent per group: practices and settings (including city and prayer time settings),
   allergies and diet, fasting history (with exception dates, without the reasons); a record of consents. Practices
   can reveal religious belief and allergies are health data, so they are synced only with explicit consent, which
   you can withdraw in Profile. Stored in the EU (Frankfurt) with Supabase.
4. **AI meal suggestions (optional):** only after you turn them on and consent; without consent the app offers only
   our built-in recipes, which work offline. Our server sends Cloudflare Workers AI (Cloudflare, Inc.) only the food
   categories you may not eat that day and the words you added to avoid, the meal and the ingredients you pick, and
   the answer language. Never your name, email, account id, practices or religion, location, safety answers or
   exception reasons. Every suggestion is checked against the day's rule and your allergies, on the server and on the
   phone; recipes that fail are not shown. Requests and answers are not stored on our server. To limit suggestions to
   20 a day, the server keeps a one-way hash of the install id with a daily counter, deleted after 30 days; the IP
   address is used only briefly for rate limiting. Neither is linked to your account. Legal basis: your consent,
   which you withdraw in Profile (AI meal suggestions).
5. **Error reports and ratings:** what you write or choose, the date, the type, the part of the app it concerns and
   the app and rule versions. No name, email, account id, practices, location or safety answers are sent with it.
   Never linked to your account. Kept for up to 12 months.
6. **Reminders** are local notifications; no push tokens.
7. **App updates:** fixes that need no new store version are downloaded from Expo (650 Industries, Inc.). The check
   sends the operating system, app version, release channel, our project id and a random id Expo creates on the
   phone. None of it is linked to your account or identifies you.
8. **Fasting data from our server:** the app downloads public data from our server: fasting rules, the list of
   cities, prayer time calculation methods and prayer times. This lets a rule correction arrive without a new app
   version. The phone checks when you open the app, at most once a day, also without an account. The request is the
   same for every user and holds nothing about you: no account, no install id, none of your settings. Like any
   internet connection it reveals the phone's IP address, which we do not use to identify you. The app keeps the
   downloaded data on the phone and also uses it offline.
9. **Family:** you make the family code on your phone and send it yourself, through an app you choose (for example a
   messaging app). The code holds the name you type, the practices you follow (which reveal your religion), your
   fasting strictness, intermittent fasting plan, city, prayer time method and Ramadan start shift. It does not hold
   allergies, diet and words you avoid, health and age answers, exceptions, corrected days, chosen voluntary days,
   patron saint day or account. Anyone who gets the code can read everything in it and pass it on; a code once sent
   cannot be recalled. The code never passes through our server: we never receive or store it. Codes that others send
   you are kept only on your phone: never sent to a server, not included in your data export, and deleted when you
   delete the data on your phone.
10. **Processors:** Supabase (database, sign-in and server functions, EU); Cloudflare (AI meal suggestions, only with
    your consent, Cloudflare network, also outside the EU); Expo (app updates, USA). Google and Apple process sign-in,
    when you choose it, as independent controllers under their own privacy policies. Transfers outside the EU rely on
    standard contractual clauses. No selling of data, no ads, no tracking.
11. **Retention and deletion:** account data until you delete the account in the app (Profile → Delete account),
    which deletes all server data and, for Apple sign-in, revokes it with Apple. You can also request deletion without
    the app on the Support page. AI counters are deleted after 30 days, error reports and ratings after 12 months at
    most.
12. **Your rights:** access, rectification, erasure, portability (Profile → Export my data), restriction and withdrawal
    of consent at any time. Write to info@fastselfai.com; we answer within 30 days. You can complain to the
    Montenegrin Personal Data Protection Agency or to the supervisory authority where you live.
13. **Children:** intermittent fasting is disabled for users under 18. Accounts are not intended for children under 16
    without parental consent.
14. **Health:** fastself.ai is not a medical app and gives no medical advice. AI meal suggestions are not dietary or
    health advice.
15. **Changes:** material changes are announced in the app.
